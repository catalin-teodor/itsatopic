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
import {
  syncPickWithAlgolia,
  updatePickLikeCount,
  removeNotificationsForDeletedPick,
  createNotificationsForNewPick
} from "./picks";
import {
  syncTopicWithAlgolia,
  syncCommentsWithAlgolia,
  incrementCommentCount,
  decrementCommentCount,
  updateCommentLikeCount,
  addChildrenToComment,
  removeChildrenFromComment,
  createNotificationForAssociatedPick,
  sendNotificationForCommentReply,
  updateParticipantList,
  removeNotificationsForDeletedTopic
} from "./topics";
import { sendMailNotifications } from "./notification";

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

export const processUserWrite = functions
  .region("europe-west1")
  .firestore.document("users/{userId}")
  .onWrite((snapshot, context) => {
    const promises = [
      syncUserWithAlgolia(snapshot).catch(e => {
        console.error(
          "Failed saving user to Algolia. Check logs above for details."
        );
      }),
      createCustomerOnBraintree(snapshot, context).catch(e => {
        console.error(
          "Failed creating customer on Braintree. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processUserUpdate = functions
  .region("europe-west1")
  .firestore.document("users/{userId}")
  .onUpdate((snapshot, context) => {
    const promises = [
      updateUserPhotoId(snapshot).catch(e => {
        console.error(
          "Failed updating comment photos for user with updated profile picture. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processPickCreation = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onCreate((snapshot, context) => {
    const promises = [
      createNotificationsForNewPick(snapshot, context).catch(e => {
        console.error(
          "Failed sending notification for new pick. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processPickDeletion = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onDelete((snapshot, context) => {
    const promises = [
      removeNotificationsForDeletedPick(snapshot, context).catch(e => {
        console.error(
          "Failed removing notifications for deleted pick. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processPickWrite = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onWrite((snapshot, context) => {
    const promises = [
      syncPickWithAlgolia(snapshot).catch(e => {
        console.error(
          "Failed saving pick to Algolia. Check logs above for details."
        );
      }),
      addPickTasksCallback(snapshot, context).catch(e => {
        console.error(
          "Failed creating scheduled tasks for pick. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processPickUpdate = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/picks/{pickId}")
  .onUpdate((snapshot, context) => {
    const promises = [
      updatePickLikeCount(snapshot, context).catch(e => {
        console.error(
          "Failed updating pick like count. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processTopicWrite = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/topics/{topicId}")
  .onWrite((snapshot, context) => {
    return syncTopicWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving topic to Algolia. Check logs above for details."
      );
    });
  });

export const processTopicUpdates = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/topics/{topicId}")
  .onUpdate((snapshot, context) => {
    const promises = [
      createNotificationForAssociatedPick(snapshot, context).catch(e => {
        console.error(
          "Failed creating notificaitons for new associated pick. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processTopicDeletion = functions
  .region("europe-west1")
  .firestore.document("categories/{categoryId}/topics/{topicId}")
  .onDelete((snapshot, context) => {
    const promises = [
      removeNotificationsForDeletedTopic(snapshot, context).catch(e => {
        console.error(
          "Failed removing notifications for deleted topic. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processCommentUpdate = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onUpdate((snapshot, context) => {
    const promises = [
      updateCommentLikeCount(snapshot, context).catch(e => {
        console.error(
          "Failed updating comment like count. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processCommentCreation = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onCreate((snapshot, context) => {
    const promises = [
      incrementCommentCount(snapshot, context).catch(e => {
        console.error(
          "Failed incrementing comment count for topic. Check logs above for details"
        );
      }),
      addChildrenToComment(snapshot, context).catch(e => {
        console.error(
          "Failed adding children to comment. Check logs above for details."
        );
      }),
      sendNotificationForCommentReply(snapshot, context).catch(e => {
        console.error(
          "Failed sending notificaiton for comment reply. Check logs above for details."
        );
      }),
      updateParticipantList(snapshot, context).catch(e => {
        console.error(
          "Failed updating participant list for topic. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processCommentDeletion = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onDelete((snapshot, context) => {
    const promises = [
      decrementCommentCount(snapshot, context).catch(e => {
        console.error(
          "Failed decrementing comment count for topic. Check logs above for details"
        );
      }),
      removeChildrenFromComment(snapshot, context).catch(e => {
        console.error(
          "Failed removing children from comment on topic. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processCommentWrite = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/topics/{topicId}/comments/{commentId}"
  )
  .onWrite((snapshot, context) => {
    const promises = [
      syncCommentsWithAlgolia(snapshot).catch(e => {
        console.error(
          "Failed saving comment to Algolia. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processAddressWrite = functions
  .region("europe-west1")
  .firestore.document("users/{userId}/addresses/{addressId}")
  .onWrite((snapshot, context) => {
    const promises = [
      addAddressToBraintreeCallback(snapshot, context).catch(e => {
        console.error(
          "Failed processing address write for user " +
            context.params.userId +
            ". Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });

export const processPickJoinedWrite = functions
  .region("europe-west1")
  .firestore.document(
    "categories/{categoryId}/picks/{pickId}/joined/{joinedId}"
  )
  .onWrite((snapshot, context) => {
    const promises = [
      deleteUserFromJoinedObjectCallback(snapshot, context).catch(e => {
        console.error(
          "Failed removing user from joined object in pick with id " +
            context.params.pickId +
            " in category " +
            context.params.categoryId +
            ". Check log above for details."
        );
      })
    ];

    return Promise.all(promises);
  });

export const generatePaymenmtKey = functions
  .region("europe-west1")
  .https.onRequest(generatePaymentKeyCallback);

export const joinPick = functions
  .region("europe-west1")
  .https.onRequest(joinPickCallback);

export const processNotificationCreation = functions
  .region("europe-west1")
  .firestore.document("notifications/{notificationId}")
  .onCreate((snapshot, context) => {
    const promises = [
      sendMailNotifications(snapshot, context).catch(e => {
        console.error(
          "Failed sending notifications. Check logs above for details."
        );
      })
    ];
    return Promise.all(promises);
  });
