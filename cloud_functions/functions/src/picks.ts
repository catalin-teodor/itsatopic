import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as algoliasearch from "algoliasearch";
import { NotificationModel } from "../models/notification";
import { Collection } from "./collection";

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

const isProd = admin.instanceId().app.options.projectId === "itsatopic-prod";
const pickIndex = algoliaClient.initIndex(isProd ? "prod_picks" : "dev_picks");

export const syncPickWithAlgolia = async (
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
      if (data.endDate && data.endDate.toDate) {
        data.endDate = data.endDate.toDate();
      }
      return pickIndex.saveObject({
        ...snapshot.after.data(),
        objectID: snapshot.after.id
      });
    } else {
      return pickIndex.deleteObject(snapshot.before.id);
    }
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const updatePickLikeCount = async (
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

export const createNotificationsForNewPick = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const nameCapitalized = (name: string) =>
      name.charAt(0).toUpperCase() + name.slice(1);

    const pickData = snapshot.data();
    if (!pickData) {
      return null;
    }

    const pickCommunity = pickData.category as string;
    if (!pickCommunity) {
      return null;
    }

    const firestore = admin.firestore();

    // If the user is in this pick's topic, they will receive a more specific notification from there.
    let topicParticipants: string[] = [];
    const relatedTopicId = pickData.relatedTopicId;
    if (relatedTopicId) {
      const topicDoc = await firestore
        .collection(Collection.Categories)
        .doc(pickCommunity)
        .collection(Collection.Topics)
        .doc(relatedTopicId)
        .get();
      const topicData = topicDoc.data();
      if (topicData && topicData.participants) {
        topicParticipants = Object.keys(topicData.participants);
      }
    }

    const notif: NotificationModel = {
      body: `${pickData.name} has just popped up, check it out!`,
      title: `New pick in ${nameCapitalized(pickCommunity)}`,
      pictureId: pickData.pictures[0],
      relatedObjectType: "pick",
      relatedObjectPath: snapshot.ref.path,
      viewed: false,
      id: null as any, // Calm Typescript types down
      targetUserId: null as any // Calm Typescript types down
    };

    const communityDoc = await firestore
      .collection(Collection.Categories)
      .doc(pickCommunity)
      .get();

    const communityData = communityDoc.data();
    if (!communityData || !communityData.members) {
      return null;
    }

    const communityMembers = Object.keys(communityData.members);
    const notificationPromises = communityMembers
      .map(userId => {
        if (topicParticipants.includes(userId)) {
          return null;
        }

        const notificationDeepCopy = JSON.parse(
          JSON.stringify(notif)
        ) as NotificationModel;
        const newNotificationRef = firestore
          .collection(Collection.Notifications)
          .doc();
        notificationDeepCopy.targetUserId = userId;
        notificationDeepCopy.id = newNotificationRef.id;
        return newNotificationRef.set(notificationDeepCopy);
      })
      .filter(p => p !== null);
    return Promise.all(notificationPromises);
  } catch (e) {
    console.error(e);
    return null;
  }
};

export const removeNotificationsForDeletedPick = async (
  snapshot: FirebaseFirestore.DocumentSnapshot,
  _context: functions.EventContext
) => {
  try {
    const firestore = admin.firestore();
    const oldPickPath = snapshot.ref.path;
    const relatedNotifications = await firestore
      .collection(Collection.Notifications)
      .where("relatedObjectPath", "==", oldPickPath)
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
