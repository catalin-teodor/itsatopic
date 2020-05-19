import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import "firebase/messaging";

// Get the base64 representation of the config from env and parse it to an object
const base64Config = process.env.firebaseConfig;
const configBuffer = Buffer.from(base64Config, "base64");
const config = JSON.parse(configBuffer.toString("ascii"));
console.log("config", config);
class Firebase {
  auth: app.auth.Auth;
  firestore: app.firestore.Firestore;
  messaging: app.messaging.Messaging;

  FacebookAuthProvider: typeof app.auth.FacebookAuthProvider;
  TwitterAuthProvider: typeof app.auth.TwitterAuthProvider;
  GoogleAuthProvider: typeof app.auth.GoogleAuthProvider;
  FieldValue: typeof app.firestore.FieldValue;

  constructor() {
    if (!app.apps.length) {
      app.initializeApp(config);
    }

    this.auth = app.auth();
    this.FacebookAuthProvider = app.auth.FacebookAuthProvider;
    this.TwitterAuthProvider = app.auth.TwitterAuthProvider;
    this.GoogleAuthProvider = app.auth.GoogleAuthProvider;

    this.firestore = app.firestore();
    this.FieldValue = app.firestore.FieldValue;

    if (process.browser && app.messaging.isSupported()) {
      this.messaging = app.messaging();
    }
  }
}

export default Firebase;
