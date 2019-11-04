import * as braintree from "braintree";
import * as functions from "firebase-functions";
import * as moment from "moment";
import * as sendgrid from "@sendgrid/mail";
import * as admin from "firebase-admin";
import * as corsModule from "cors";
import { Collection } from "./collection";

sendgrid.setApiKey(functions.config().sendgrid.api_key);
const gateway = new braintree.BraintreeGateway({
  environment: braintree.Environment.Sandbox,
  merchantId: functions.config().braintree.merchant_id,
  publicKey: functions.config().braintree.public_key,
  privateKey: functions.config().braintree.private_key
});

const cors = corsModule();

export const generatePaymentKey = (
  req: functions.https.Request,
  res: functions.Response
) => {
  cors(req, res, async () => {
    if (!req.body.idToken) {
      return res.send(400);
    }
    try {
      const token = await admin.auth().verifyIdToken(req.body.idToken);
      const uid = token.uid;
      const userDoc = await admin
        .firestore()
        .collection(Collection.UserPrivate)
        .doc(uid)
        .get();

      const reqObj = {} as any;
      const objData = userDoc.data();
      if (objData) {
        const braintreeId = objData.braintreeId || null;
        if (braintreeId) {
          reqObj["customerId"] = braintreeId;
        }
      }

      const braintreeResp = await gateway.clientToken.generate(reqObj);
      if (braintreeResp.success) {
        return res.send(braintreeResp.clientToken);
      }
      console.error(JSON.stringify(braintreeResp.errors.deepErrors()));
      return res.send(500);
    } catch (e) {
      console.error(e);
      return res.send(500);
    }
  });
};

export const addPickTasks = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
) => {
  try {
    if (snapshot.after.exists) {
      const pickId = snapshot.after.id;

      if (snapshot.before.exists) {
        const existingTaskQuery = await admin
          .firestore()
          .collection(Collection.ScheduledTasks)
          .where(`options.pickId`, "==", pickId)
          .get();
        existingTaskQuery.forEach(ref =>
          ref.ref
            .delete()
            .catch(e => console.error("Failed deleting scheduled task: " + e))
        );
      }

      const pickData = snapshot.after.data();
      if (!pickData) {
        // Y tho
        return null;
      }
      const categoryId = pickData.category;

      const initialTaskRef = admin
        .firestore()
        .collection(Collection.ScheduledTasks)
        .doc();

      const finalTaskRef = admin
        .firestore()
        .collection(Collection.ScheduledTasks)
        .doc();

      const initialScheduledTask = {
        options: {
          pickId: pickId,
          categoryId: categoryId
        },
        performAt: pickData.endDate,
        status: "scheduled",
        worker: "attemptPaymentForPick",
        id: initialTaskRef.id
      };

      const finalScheduledTask = {
        options: {
          pickId: pickId,
          categoryId: categoryId
        },
        performAt: moment(pickData.endDate)
          .add(2, "days")
          .toDate(),
        status: "scheduled",
        worker: "proceedToFinalPayment",
        id: initialTaskRef.id
      };

      await initialTaskRef.set(initialScheduledTask);
      await finalTaskRef.set(finalScheduledTask);
      return null;
    } else {
      const pickId = snapshot.after.id;

      const existingTaskQuery = await admin
        .firestore()
        .collection(Collection.ScheduledTasks)
        .where(`options.pickId`, "==", pickId)
        .get();
      existingTaskQuery.forEach(ref =>
        ref.ref
          .delete()
          .catch(e => console.error("Failed deleting scheduled task: " + e))
      );
      return null;
    }
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const joinPick = (
  req: functions.https.Request,
  res: functions.Response
) => {
  cors(req, res, async () => {
    if (!req.body.idToken) {
      return res.send(400);
    }
    try {
      const token = await admin.auth().verifyIdToken(req.body.idToken);
      const uid = token.uid;

      const userPrivateDoc = await admin
        .firestore()
        .collection(Collection.UserPrivate)
        .doc(uid)
        .get();

      const privateData = userPrivateDoc.data();
      if (!privateData) {
        console.error(
          `No private data info for user with id ` + userPrivateDoc.id
        );
        return res.send(500);
      }
      const braintreeId = privateData.braintreeId;
      const nonce = req.body.nonce;
      await gateway.customer.update(braintreeId, {
        paymentMethodNonce: nonce
      });

      const pickRef = admin
        .firestore()
        .collection(Collection.Categories)
        .doc(req.body.categoryId)
        .collection(Collection.Picks)
        .doc(req.body.pickId);

      const pick = await pickRef.get();
      const pickData = pick.data();

      if (!pickData) {
        console.error(`No pick data for pick with id ` + pick.id);
        return null;
      }

      const billingAddressId = req.body.billingAddressId;
      const shippingAddressId = req.body.shippingAddressId;

      const joinRef = pickRef.collection(Collection.Joined).doc();
      const batch = admin.firestore().batch();
      batch.set(joinRef, {
        id: joinRef.id,
        userId: uid,
        joinDate: admin.firestore.FieldValue.serverTimestamp(),
        purchasePrice: pickData.price,
        billingAddressId,
        shippingAddressId
      });

      const pickEditDoc = {} as any;
      pickEditDoc[`joined.${uid}`] = true;

      batch.update(pickRef, pickEditDoc);

      await batch.commit();
      return res.send(200);
    } catch (e) {
      console.error(e);
      return res.send(500);
    }
  });
};

export const attemptPaymentForPick = async (options: {
  pickId: string;
  categoryId: string;
}) => {
  const poepleWhoJoinedPick = await admin
    .firestore()
    .collection(Collection.Categories)
    .doc(options.categoryId)
    .collection(Collection.Picks)
    .doc(options.pickId)
    .collection(Collection.Joined)
    .get();

  poepleWhoJoinedPick.forEach(async person => {
    const personDocData = person.data();
    if (!personDocData) {
      return;
    }

    const billingAddressId = personDocData.billingAddressId;
    const shippingAddressId = personDocData.shippingAddressId;

    const userPrivateDoc = await admin
      .firestore()
      .collection(Collection.UserPrivate)
      .doc(person.id)
      .get();

    const userPrivateData = userPrivateDoc.data();

    if (!userPrivateData) {
      return;
    }

    const braintreeId = userPrivateData.braintreeId;
    const saleObject: braintree.TransactionRequest = {
      customerId: braintreeId,
      amount: personDocData.purchasePrice
    };

    if (billingAddressId) {
      const billingAddressDoc = await admin
        .firestore()
        .collection(Collection.Users)
        .doc(person.id)
        .collection(Collection.Addresses)
        .doc(billingAddressId)
        .get();

      const billingAddressData = billingAddressDoc.data();
      if (billingAddressData) {
        saleObject.billingAddressId = billingAddressData.braintreeId;
      }
    }

    if (shippingAddressId) {
      const shippinhAddressDoc = await admin
        .firestore()
        .collection(Collection.Users)
        .doc(person.id)
        .collection(Collection.Addresses)
        .doc(shippingAddressId)
        .get();

      const shippingAddressData = shippinhAddressDoc.data();
      if (shippingAddressData) {
        saleObject.shippingAddressId = shippingAddressData.braintreeId;
      }
    }

    const sale = await gateway.transaction.sale(saleObject);
    if (sale.success) {
      try {
        await person.ref.update({
          transactionId: sale.transaction.id
        });
      } catch (e) {
        console.error(e);
      }

      try {
        await sendgrid.send({
          to: userPrivateData.email,
          // TODO: Change this email address, subject, text
          from: "team@itsatopic.com",
          subject: "Purchase successful",
          text: "Pick purchase is successful!"
        });
      } catch (e) {
        console.error(e);
      }
    } else {
      const status = sale.transaction.status;
      // TODO: Use error message
      // let errorMessage: string;
      let shouldUpdatePaymentDetails = false;
      if (status === "processor_declined") {
        const type = sale.transaction.processorResponseType;
        if (type === "hard_declined") {
          shouldUpdatePaymentDetails = true;
        }
        // errorMessage = sale.transaction.processorResponseText;
      } else if (status === "gateway_rejected") {
        shouldUpdatePaymentDetails = true;
      }

      try {
        await sendgrid.send({
          to: userPrivateData.email,
          // TODO: Change this email address, subject, text
          from: "team@itsatopic.com",
          subject: "Purchase failed",
          text:
            "Pick purchase has failed." + shouldUpdatePaymentDetails
              ? "Please update your payment settings."
              : "We will try again in 2 days."
        });
      } catch (e) {
        console.error(e);
      }
    }
  });
};

export const proceedToFinalPayment = async (options: {
  pickId: string;
  categoryId: string;
}) => {
  const poepleWhoJoinedPick = await admin
    .firestore()
    .collection(Collection.Categories)
    .doc(options.categoryId)
    .collection(Collection.Picks)
    .doc(options.pickId)
    .collection(Collection.Joined)
    .get();

  poepleWhoJoinedPick.forEach(async person => {
    const privateUserRef = admin
      .firestore()
      .collection(Collection.UserPrivate)
      .doc(person.id);

    const personData = person.data();
    if (!personData) {
      console.error(`No data info for user with id ` + person.id);
      return;
    }
    const transactionId = personData.transactionId as string;
    if (transactionId) {
      // Previous request has been approved
      const transcationResult = await gateway.transaction.submitForSettlement(
        transactionId
      );
      if (!transcationResult.success) {
        const privateUserDoc = await privateUserRef.get();
        const privateUserData = privateUserDoc.data();
        if (!privateUserData) {
          console.error(
            `No private data info for user with id ` + privateUserDoc.id
          );
          return;
        }
        try {
          await sendgrid.send({
            to: privateUserData.email,
            // TODO: Change this email address, subject, text
            from: "team@itsatopic.com",
            subject: "Purchase failed",
            text: "Pick purchase has failed."
          });
        } catch (e) {
          console.error(e);
        }
      }
    } else {
      // Previous request was denied
      const privateUserDoc = await privateUserRef.get();
      const privateUserData = privateUserDoc.data();
      if (!privateUserData) {
        console.error(
          `No private data info for user with id ` + privateUserDoc.id
        );
        return;
      }

      const braintreeId = privateUserData.braintreeId;
      const sale = await gateway.transaction.sale({
        customerId: braintreeId,
        amount: personData.purchasePrice,
        options: {
          submitForSettlement: true
        }
      });
      let mailSubject = "";
      let mailText = "";

      if (sale.success) {
        mailSubject = "Success";
        mailText = "Success purchasing pick";
      } else {
        mailSubject = "Failure";
        mailText = "Failure purchasing pick";
      }
      try {
        await sendgrid.send({
          to: privateUserData.email,
          // TODO: Change this email address, subject, text
          from: "team@itsatopic.com",
          subject: mailSubject,
          text: mailText
        });
      } catch (e) {
        console.error(e);
      }
    }
  });
};

export const createCustomerOnBraintree = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
) => {
  try {
    if (snapshot.after) {
      const data = snapshot.after.data();
      if (!data) {
        return null;
      }
      const braintreeId = data.braintreeId;

      const updateDoc = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email
      };
      if (braintreeId) {
        return gateway.customer.update(braintreeId, updateDoc);
      } else {
        const result = await gateway.customer.create(updateDoc);
        await snapshot.after.ref.update({
          braintreeId: result.customer.id
        });
      }
    } else {
      const data = snapshot.before.data();
      if (!data) {
        return;
      }
      const braintreeId = data.braintreeId;
      return gateway.customer.delete(braintreeId);
    }
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const addAddressToBraintree = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
) => {
  if (snapshot.after) {
    const data = snapshot.after.data();
    if (!data) {
      return null;
    }

    const userRef = snapshot.after.ref.parent.parent;
    if (!userRef) {
      return null;
    }
    const userId = userRef.id;
    const privateUserDoc = await admin
      .firestore()
      .collection(Collection.UserPrivate)
      .doc(userId)
      .get();
    const privateData = privateUserDoc.data();
    if (!privateData || !privateData.braintreeId) {
      return null;
    }

    const braintreeId = data.braintreeId;
    if (braintreeId) {
      await gateway.address.update(privateData.braintreeId, braintreeId, {
        countryName: data.country || "",
        locality: data.locality || "",
        postalCode: data.postalCode || "",
        region: data.region || "",
        streetAddress: data.streetAddress || ""
      });
    } else {
      const braintreeAddress = await gateway.address.create({
        customerId: privateData.braintreeId,
        countryName: data.country || "",
        locality: data.locality || "",
        postalCode: data.postalCode || "",
        region: data.region || "",
        streetAddress: data.streetAddress || ""
      });
      await snapshot.after.ref.update({
        braintreeId: braintreeAddress.address.id
      });
    }
  } else {
    const data = snapshot.before.data();
    if (!data) {
      return null;
    }
    const braintreeId = data.braintreeId;
    if (!braintreeId) {
      return;
    }

    const userRef = snapshot.before.ref.parent.parent;
    if (!userRef) {
      return null;
    }
    const userId = userRef.id;
    const privateUserDoc = await admin
      .firestore()
      .collection(Collection.UserPrivate)
      .doc(userId)
      .get();
    const privateData = privateUserDoc.data();
    if (!privateData || !privateData.braintreeId) {
      return null;
    }
    return gateway.address.delete(privateData.braintreeId, braintreeId);
  }
};

export const deleteUserFromJoinedObject = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
) => {
  try {
    if (!snapshot.after.exists) {
      const snapshotData = snapshot.before.data();
      if (!snapshotData) {
        return null;
      }
      const uid = snapshotData.userId;
      const pickRef = snapshot.before.ref.parent.parent;
      if (!pickRef) {
        return null;
      }
      const delObj = {} as any;
      delObj[`joined.${uid}`] = admin.firestore.FieldValue.delete();
      return pickRef.update(delObj);
    }
    return null;
  } catch (e) {
    console.error(e);
    return null;
  }
};
