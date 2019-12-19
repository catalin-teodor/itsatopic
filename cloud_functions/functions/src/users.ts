import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as algoliasearch from "algoliasearch";
import { Collection } from "./collection";

const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const algoliaClient = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);

const isProd = admin.instanceId().app.options.projectId === "itsatopic-prod";
const userIndex = algoliaClient.initIndex(isProd ? "prod_users" : "dev_users");

/**
 * Adds/removes/updates the user in Algolia based on the changes in the Firestore document.
 * @param snapshot Document snapshot of the user
 */
export const syncUserWithAlgolia = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>
) => {
  try {
    if (snapshot.after) {
      await userIndex.saveObject({
        ...snapshot.after.data(),
        objectID: snapshot.after.id
      });
    } else {
      await userIndex.deleteObject(snapshot.before.id);
    }
  } catch (e) {
    console.error(e);
  }
};

/**
 * Updates the photoId in all the documments it is currently denormalized in.
 * Current only in use with comments.
 * @param snapshot Document snapshot of the user
 */
export const updateUserPhotoId = async (
  snapshot: functions.Change<FirebaseFirestore.DocumentSnapshot>
) => {
  if (!snapshot.after || !snapshot.after.data()) {
    // We don't need to update anything if the user disappears (i.e. is deleted), do we?
    return null;
  }

  if (!snapshot.before || !snapshot.before.data()) {
    // If the user has just registered, they surely don't have any published comments.
    return null;
  }

  const currentData = snapshot.after.data();
  const previousData = snapshot.before.data();

  // We can force null cohresion, checking is already done above.
  const currentPhotoId = currentData!.photoId;
  const previousPhotoId = previousData!.photoId;

  if (currentPhotoId === previousPhotoId) {
    // Nothing to do if the photo ids are the same.
    return null;
  }

  const userId = snapshot.after.id;
  const firestore = admin.firestore();

  try {
    const comments = await firestore
      .collectionGroup(Collection.Comments)
      .where("creatorId", "==", userId)
      .get();
    const commentPromises = comments.docs.map(commentDoc => {
      return commentDoc.ref
        .update({
          creatorPhotoId: currentPhotoId
        })
        .catch(e => {
          const commentData = commentDoc.data();
          const topicId = commentData.topicId;
          const category = commentData.category;
          console.error(
            "Failed updating profile picture for comment with id " +
              commentDoc.id +
              " in topic with id " +
              topicId +
              " , category " +
              category +
              ". Error details below."
          );
          console.error(e);
        });
    });
    return Promise.all(commentPromises);
  } catch (e) {
    console.error(
      "Failed getting comments for user with id " +
        userId +
        ". Error details below."
    );
    console.error(e);
    return null;
  }
};
