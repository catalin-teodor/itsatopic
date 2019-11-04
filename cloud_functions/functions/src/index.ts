import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { syncUserWithAlgolia } from "./users";
import { Collection } from "./collection";
import {
  generatePaymentKey as generatePaymentKeyCallback,
  proceedToFinalPayment,
  attemptPaymentForPick,
  joinPick as joinPickCallback,
  createCustomerOnBraintree,
  addAddressToBraintree as addAddressToBraintreeCallback,
  addPickTasks as addPickTasksCallback,
  deleteUserFromJoinedObject as deleteUserFromJoinedObjectCallback
} from "./braintree";
import { Workers } from "./workers";

admin.initializeApp();

const workers: Workers = {
  proceedToFinalPayment: proceedToFinalPayment,
  attemptPaymentForPick: attemptPaymentForPick
};

/**
 * Emulate a dynamic cron every 60s
 */
export const taskRunner = functions
  .runWith({ memory: "2GB" })
  .pubsub.schedule("* * * * *")
  .onRun(async context => {
    // Consistent timestamp
    const now = admin.firestore.Timestamp.now();

    // Query all documents ready to perform
    const query = admin
      .firestore()
      .collection(Collection.ScheduledTasks)
      .where("performAt", "<=", now)
      .where("status", "==", "scheduled");

    const tasks = await query.get();

    // Jobs to execute concurrently.
    const jobs: Promise<any>[] = [];

    // Loop over documents and push job.
    tasks.forEach(snapshot => {
      const { worker, options } = snapshot.data();

      const job = workers[worker](options)

        // Update doc with status on success or error
        .then(() => snapshot.ref.update({ status: "complete" }))
        .catch((err: any) => {
          snapshot.ref.update({ status: "error" }).catch(e => console.error(e));
          console.error(err);
        });

      jobs.push(job);
    });

    // Execute all jobs concurrently
    return await Promise.all(jobs);
  });

export const addUsersToAlgolia = functions
  .region("europe-west1")
  .firestore.document("users/{userId}")
  .onWrite((snapshot, context) => {
    syncUserWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving user to Algolia. Check logs above for details."
      );
    });
  });

export const addUsersToBraintree = functions
  .region("europe-west1")
  .firestore.document("user_private/{userId}")
  .onWrite(createCustomerOnBraintree);

export const addAddressToBraintree = functions
  .region("europe-west1")
  .firestore.document("users/{userId}/addresses/{addressId}")
  .onWrite(addAddressToBraintreeCallback);

export const deleteUserFromJoinedObject = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/picks/{pickId}/joined/{joinedId}"
  )
  .onWrite(deleteUserFromJoinedObjectCallback);

export const addPickTasks = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onWrite(addPickTasksCallback);

export const generatePaymenmtKey = functions
  .region("europe-west1")
  .https.onRequest(generatePaymentKeyCallback);

export const joinPick = functions
  .region("europe-west1")
  .https.onRequest(joinPickCallback);
