import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as algoliasearch from "algoliasearch";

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
