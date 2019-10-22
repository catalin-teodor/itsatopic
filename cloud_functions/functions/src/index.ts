import * as functions from "firebase-functions";
import { syncUserWithAlgolia } from "./users";

// // Start writing Firebase Functions
// // https://firebase.google.com/docs/functions/typescript
//
// export const helloWorld = functions.https.onRequest((request, response) => {
//  response.send("Hello from Firebase!");
// });

export const addUsersToAlgolia = functions.firestore
  .document("users/{userId}")
  .onWrite((snapshot, context) => {
    syncUserWithAlgolia(snapshot).catch(e => {
      console.error(
        "Failed saving user to Algolia. Check logs above for details."
      );
    });
  });
