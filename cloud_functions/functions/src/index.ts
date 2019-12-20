import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
admin.initializeApp();

import { syncUserWithAlgolia, updateUserPhotoId } from "./users";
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
import { syncPickWithAlgolia, updatePickLikeCount } from "./picks";
import {
  syncTopicWithAlgolia,
  syncCommentsWithAlgolia,
  updateParticipantCount,
  incrementCommentCount,
  decrementCommentCount,
  updateCommentLikeCount,
  addChildrenToComment,
  removeChildrenFromComment
} from "./topics";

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
    return syncUserWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving user to Algolia. Check logs above for details."
      );
    });
  });

export const updateCommentPhotoIds = functions
  .region("europe-west1")
  .firestore.document("users/{userId}")
  .onUpdate((snapshot, context) => {
    return updateUserPhotoId(snapshot).catch(e => {
      console.error(
        "Failed updating comment photos for user with updated profile picture. Check logs above for details."
      );
    });
  });

export const addPicksToAlgolia = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onWrite((snapshot, context) => {
    return syncPickWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving pick to Algolia. Check logs above for details."
      );
    });
  });

export const updatePickLikeCountFunction = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onUpdate(updatePickLikeCount);

export const addTopicsToAlgolia = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/topics/{topicId}")
  .onWrite((snapshot, context) => {
    return syncTopicWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving topic to Algolia. Check logs above for details."
      );
    });
  });

export const updateTopicParticipantCount = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/topics/{topicId}")
  .onWrite(updateParticipantCount);

export const updateTopicCommentLikeCount = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onUpdate(updateCommentLikeCount);

export const incrementTopicCommentCount = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onCreate(incrementCommentCount);

export const decrementTopicCommentCount = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onDelete(decrementCommentCount);

export const addChildrenToTopicComments = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onCreate(addChildrenToComment);

export const removeChildrenFromTopicComments = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onDelete(removeChildrenFromComment);

export const addCommentsToAlgolia = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onWrite((snapshot, context) => {
    return syncCommentsWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving comment to Algolia. Check logs above for details."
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
