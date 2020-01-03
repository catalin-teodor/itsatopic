import * as braintree from "braintree";
import * as functions from "firebase-functions";
import * as moment from "moment";
import * as admin from "firebase-admin";
import * as corsModule from "cors";
import { Collection } from "./collection";
import { NotificationModel } from "../models/notification";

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
  if (!options || !options.pickId || !options.categoryId) {
    return null;
  }

  const firestore = admin.firestore();
  const pickRef = firestore
    .collection(Collection.Categories)
    .doc(options.categoryId)
    .collection(Collection.Picks)
    .doc(options.pickId);

  const pickDoc = await pickRef.get();
  const pickData = pickDoc.data();
  if (!pickData) {
    return null;
  }

  const poepleWhoJoinedPick = await pickRef.collection(Collection.Joined).get();

  poepleWhoJoinedPick.forEach(async person => {
    const personDocData = person.data();
    if (!personDocData) {
      return;
    }

    const billingAddressId = personDocData.billingAddressId;
    const shippingAddressId = personDocData.shippingAddressId;

    const userPrivateDoc = await firestore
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
      const billingAddressDoc = await firestore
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
      const shippinhAddressDoc = await firestore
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
        const notificationRef = firestore
          .collection(Collection.Notifications)
          .doc();
        const notification: NotificationModel = {
          title: "Pick purchase successful",
          body: `The pick ${pickData.name} has just ended, and your purchase was successful. The final payment will be in two days. Congratulations!`,
          id: notificationRef.id,
          pictureId: pickData.pictures[0],
          relatedObjectPath: pickDoc.ref.path,
          relatedObjectType: "pick",
          targetUserId: person.id,
          viewed: false
        };
        await notificationRef.set(notification);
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
        const notificationRef = firestore
          .collection(Collection.Notifications)
          .doc();
        const notification: NotificationModel = {
          title: "Pick purchase failed",
          body: `The pick ${
            pickData.name
          } has just ended, and your purchase has unfortunately failed. ${
            shouldUpdatePaymentDetails
              ? "Please update your payment settings."
              : "We'll try again in 2 days."
          }`,
          id: notificationRef.id,
          pictureId: pickData.pictures[0],
          relatedObjectPath: pickDoc.ref.path,
          relatedObjectType: "pick",
          targetUserId: person.id,
          viewed: false
        };
        await notificationRef.set(notification);
      } catch (e) {
        console.error(e);
      }
    }
  });
  return null;
};

export const proceedToFinalPayment = async (options: {
  pickId: string;
  categoryId: string;
}) => {
  const firestore = admin.firestore();

  const pickRef = firestore
    .collection(Collection.Categories)
    .doc(options.categoryId)
    .collection(Collection.Picks)
    .doc(options.pickId);

  const pickDoc = await pickRef.get();
  const pickData = pickDoc.data();
  if (!pickData) {
    return null;
  }

  const poepleWhoJoinedPick = await pickRef.collection(Collection.Joined).get();

  poepleWhoJoinedPick.forEach(async person => {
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
        try {
          const notificationRef = firestore
            .collection(Collection.Notifications)
            .doc();
          const notification: NotificationModel = {
            title: "Pick purchase failed",
            body: `We've just tried making the final payment for ${pickData.name}, but it unfortunately failed.`,
            id: notificationRef.id,
            pictureId: pickData.pictures[0],
            relatedObjectPath: pickDoc.ref.path,
            relatedObjectType: "pick",
            targetUserId: person.id,
            viewed: false
          };
          await notificationRef.set(notification);
        } catch (e) {
          console.error(e);
        }
      }
    } else {
      // Previous request was denied
      const privateUserDoc = await firestore
        .collection(Collection.UserPrivate)
        .doc(person.id)
        .get();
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
      let notificationTitle = "";
      let notificationBody = "";

      if (sale.success) {
        notificationTitle = "Success purchasing pick";
        notificationBody =
          "We've just made the final payment for ${pickData.name}. Congratulations! We will start shipping soon.";
      } else {
        notificationTitle = "Failure purchasing pick";
        notificationBody =
          "We've just tried making the final payment for ${pickData.name}, but it unfortunately failed.";
      }
      try {
        const notificationRef = firestore
          .collection(Collection.Notifications)
          .doc();
        const notification: NotificationModel = {
          title: notificationTitle,
          body: notificationBody,
          id: notificationRef.id,
          pictureId: pickData.pictures[0],
          relatedObjectPath: pickDoc.ref.path,
          relatedObjectType: "pick",
          targetUserId: person.id,
          viewed: false
        };
        await notificationRef.set(notification);
      } catch (e) {
        console.error(e);
      }
    }
  });
  return null;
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
