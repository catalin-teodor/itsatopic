import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as algoliasearch from "algoliasearch";
import { Collection } from "./collection";
import { NotificationModel } from "../models/notification";

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

const isProd = admin.instanceId().app.options.projectId === "itsatopic-prod";
const topicIndex = algoliaClient.initIndex(
  isProd ? "prod_topics" : "dev_topics"
);
const commentIndex = algoliaClient.initIndex(
  isProd ? "prod_comments" : "dev_comments"
);

export const syncTopicWithAlgolia = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>
) => {
  try {
    if (snapshot.after) {
      const data = snapshot.after.data();
      if (!data) {
        return null;
      }

      if (data.createdAt && data.createdAt.toDate) {
        data.createdAt = data.createdAt.toDate();
      }

      if (data.editedAt && data.editedAt.toDate) {
        data.editedAt = data.editedAt.toDate();
      }

      return topicIndex.saveObject({
        ...snapshot.after.data(),
        objectID: snapshot.after.id
      });
    } else {
      return topicIndex.deleteObject(snapshot.before.id);
    }
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const syncCommentsWithAlgolia = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>
) => {
  try {
    if (snapshot.after) {
      const data = snapshot.after.data();
      if (!data) {
        return null;
      }

      if (data.createDate && data.createDate.toDate) {
        data.createDate = data.createDate.toDate();
      }

      return commentIndex.saveObject({
        ...snapshot.after.data(),
        objectID: snapshot.after.id
      });
    } else {
      return topicIndex.deleteObject(snapshot.before.id);
    }
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const updateParticipantList = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const newCommentData = snapshot.data();
    if (!newCommentData) {
      return null;
    }

    const commentCreatorId = newCommentData.creatorId as string;
    if (!commentCreatorId) {
      // This should never happen
      return null;
    }

    const topicRef = snapshot.ref.parent.parent;
    if (!topicRef) {
      return null;
    }

    const topicDoc = await topicRef.get();
    const topicData = topicDoc.data();
    if (!topicData) {
      return null;
    }

    const existingParticipants = topicData.participants || {};
    if (existingParticipants[commentCreatorId]) {
      // User already is a participant
      return null;
    }
    existingParticipants[commentCreatorId] = true;
    return topicRef.update({
      participants: existingParticipants,
      participantCount: Object.keys(existingParticipants).length
    });
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const updateCommentLikeCount = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  _context: functions.EventContext
) => {
  try {
    if (snapshot.after) {
      const data = snapshot.after.data();
      if (!data) {
        return null;
      }

      let shouldUpdate = false;
      const beforeSnapshot = snapshot.before;
      if (!beforeSnapshot || !beforeSnapshot.exists) {
        shouldUpdate = true;
      } else {
        const beforeData = beforeSnapshot.data();
        if (!beforeData) {
          shouldUpdate = true;
        } else {
          const oldNumberOfLikes = beforeData.likeCount;
          if (Object.keys(data.likes || {}).length !== oldNumberOfLikes) {
            shouldUpdate = true;
          }
        }
      }

      if (shouldUpdate) {
        return snapshot.after.ref.update({
          likeCount: Object.keys(data.likes || {}).length
        });
      }
    }
    return null;
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const incrementCommentCount = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    const topicDoc = await admin
      .firestore()
      .collection(Collection.Categories)
      .doc(docData.category)
      .collection(Collection.Topics)
      .doc(docData.topicId)
      .get();
    if (!topicDoc || !topicDoc.exists) {
      return null;
    }

    const topicData = topicDoc.data();
    if (!topicData) {
      return null;
    }

    const previousCommentCount = topicData.commentCount || 0;
    return topicDoc.ref.update({
      commentCount: previousCommentCount + 1
    });
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const decrementCommentCount = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    const topicDoc = await admin
      .firestore()
      .collection(Collection.Categories)
      .doc(docData.category)
      .collection(Collection.Topics)
      .doc(docData.topicId)
      .get();
    if (!topicDoc || !topicDoc.exists) {
      return null;
    }

    const topicData = topicDoc.data();
    if (!topicData) {
      return null;
    }

    const previousCommentCount = topicData.commentCount;
    return topicDoc.ref.update({
      commentCount: previousCommentCount - 1
    });
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const addChildrenToComment = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    if (!docData.parentCommentId) {
      return null;
    }

    const parentCommentRef = admin
      .firestore()
      .collection(Collection.Categories)
      .doc(docData.category)
      .collection(Collection.Topics)
      .doc(docData.topicId)
      .collection(Collection.Comments)
      .doc(docData.parentCommentId);

    const updateDoc = {} as any;
    updateDoc[`children.${snapshot.id}`] = true;
    return parentCommentRef.update(updateDoc);
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const removeChildrenFromComment = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    if (!docData.parentCommentId) {
      return null;
    }

    const parentCommentRef = admin
      .firestore()
      .collection(Collection.Categories)
      .doc(docData.category)
      .collection(Collection.Topics)
      .doc(docData.topicId)
      .collection(Collection.Comments)
      .doc(docData.parentCommentId);

    const updateDoc = {} as any;
    updateDoc[`children.${snapshot.id}`] = admin.firestore.FieldValue.delete();
    return parentCommentRef.update(updateDoc);
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const createNotificationForAssociatedPick = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  _context: functions.EventContext
) => {
  try {
    if (!snapshot.after.exists) {
      return null;
    }

    const topicData = snapshot.after.data();
    if (!topicData || !topicData.associatedPickId) {
      return null;
    }

    if (snapshot.before.exists) {
      // We don't need to send a notification if the topic already has an associated pick.
      const previousTopicData = snapshot.before.data();
      if (previousTopicData && previousTopicData.associatedPickId) {
        return null;
      }
    }

    if (!topicData.participants) {
      return null;
    }

    const firestore = admin.firestore();
    const pickRef = firestore
      .collection(Collection.Categories)
      .doc(topicData.categoryId)
      .collection(Collection.Picks)
      .doc(topicData.associatedPickId);

    const pickDoc = await pickRef.get();
    const pickData = pickDoc.data();
    if (!pickData) {
      return null;
    }

    const topicParticipants = Object.keys(topicData.participants);
    const notificationPromises = topicParticipants.map(userId => {
      const notificationRef = firestore
        .collection(Collection.Notifications)
        .doc();
      const notification: NotificationModel = {
        title: "New pick for a topic you're interested in",
        body: `We saw you were interested in the topic ${topicData.name}, and a new pick has just been created for it: ${pickData.name}. Be sure to check it out!`,
        id: notificationRef.id,
        pictureId: pickData.pictures[0],
        relatedObjectPath: pickDoc.ref.path,
        relatedObjectType: "pick",
        targetUserId: userId,
        viewed: false
      };
      return notificationRef.set(notification);
    });

    return Promise.all(notificationPromises);
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const sendNotificationForCommentReply = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  const commentData = snapshot.data();
  if (!commentData || !commentData.parentCommentId) {
    return null;
  }

  try {
    const firestore = admin.firestore();
    const topicRef = firestore
      .collection(Collection.Categories)
      .doc(commentData.category)
      .collection(Collection.Topics)
      .doc(commentData.topicId);
    const parentCommentDoc = await topicRef
      .collection(Collection.Comments)
      .doc(commentData.parentCommentId)
      .get();
    const parentCommentData = parentCommentDoc.data();
    if (!parentCommentData) {
      return null;
    }

    const topicDoc = await topicRef.get();
    const topicData = topicDoc.data();
    if (!topicData) {
      return null;
    }

    const parentCommentCreatorId = parentCommentData.creatorId;
    const notificationRef = firestore
      .collection(Collection.Notifications)
      .doc();
    const notification: NotificationModel = {
      title: "New reply",
      body: `You have received a new reply for your comment: "${commentData.rawText}"`,
      id: notificationRef.id,
      pictureId: topicData.pictures[0],
      relatedObjectPath: topicDoc.ref.path,
      relatedObjectType: "topic",
      targetUserId: parentCommentCreatorId,
      viewed: false
    };
    return notificationRef.set(notification);
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const removeNotificationsForDeletedTopic = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const firestore = admin.firestore();
    const oldTopicPath = snapshot.ref.path;
    const relatedNotifications = await firestore
      .collection(Collection.Notifications)
      .where("relatedObjectPath", "==", oldTopicPath)
      .get();
    const deletePromises = relatedNotifications.docs.map(
      relatedNotificationDoc => relatedNotificationDoc.ref.delete()
    );
    return Promise.all(deletePromises);
  } catch (e) {
    console.error(e);
    return null;
  }
};
