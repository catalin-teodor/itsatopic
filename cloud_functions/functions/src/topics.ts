import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as algoliasearch from "algoliasearch";
import { Collection } from "./collection";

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

export const updateParticipantCount = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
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
          const oldNumberOfParticipants = beforeData.participantCount;
          if (
            Object.keys(data.participants || {}).length !==
            oldNumberOfParticipants
          ) {
            shouldUpdate = true;
          }
        }
      }

      if (shouldUpdate) {
        return snapshot.after.ref.update({
          participantCount: Object.keys(data.participants || {}).length
        });
      }
    }
    return null;
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const updateCommentLikeCount = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>,
  context: functions.EventContext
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
  context: functions.EventContext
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
      commentCount: previousCommentCount + 1
    });
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const decrementCommentCount = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  context: functions.EventContext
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
  context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    if (!docData.parentCommentId) {
      return null;
    }

    const parentCommentRef = await admin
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
  context: functions.EventContext
) => {
  try {
    const docData = snapshot.data();
    if (!docData) {
      return null;
    }

    if (!docData.parentCommentId) {
      return null;
    }

    const parentCommentRef = await admin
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
