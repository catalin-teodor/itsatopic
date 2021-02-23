import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import "firebase/messaging";

// Get the base64 representation of the config from env and parse it to an object
const base64Config = "ewogICJhcGlLZXkiOiAiQUl6YVN5QThRLWxfUE1Rdmg4UG1ybXowSWV1R2hHSl8zSXlXV05BIiwKICAiYXV0aERvbWFpbiI6ICJpdHNhdG9waWMtMTU0NDk5NzcxNzUyMC5maXJlYmFzZWFwcC5jb20iLAogICJwcm9qZWN0SWQiOiAiaXRzYXRvcGljLTE1NDQ5OTc3MTc1MjAiLAogICJzdG9yYWdlQnVja2V0IjogIml0c2F0b3BpYy0xNTQ0OTk3NzE3NTIwLmFwcHNwb3QuY29tIiwKICAibWVzc2FnaW5nU2VuZGVySWQiOiAiNTQ0MTg4NDE1MDI2IiwKICAiYXBwSWQiOiAiMTo1NDQxODg0MTUwMjY6d2ViOmU3Nzk0OTJmYzliZjBmZTExZTUwMmIiCn0="; // process.env.firebaseConfig ||
const configBuffer = Buffer.from(base64Config, "base64");
const config = JSON.parse(configBuffer.toString("ascii"));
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
