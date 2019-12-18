import * as functions from "firebase-functions";
import * as algoliasearch from "algoliasearch";

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

// TODO: AUtomate dev and prod here
const pickIndex = algoliaClient.initIndex("dev_picks");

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
