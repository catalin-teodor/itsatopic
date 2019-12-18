import * as functions from "firebase-functions";
import * as algoliasearch from "algoliasearch";

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

// TODO: Automate dev and prod here
const topicIndex = algoliaClient.initIndex("dev_topics");
const commentIndex = algoliaClient.initIndex("dev_comments");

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
