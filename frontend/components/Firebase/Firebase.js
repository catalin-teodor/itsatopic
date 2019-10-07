import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";

// Get the base64 representation of the config from env and parse it to an object
const base64Config = process.env.firebaseConfig;
const configBuffer = Buffer.from(base64Config, "base64");
const config = JSON.parse(configBuffer.toString("ascii"));

class Firebase {
  constructor() {
    if (!app.apps.length) {
      app.initializeApp(config);
    }
    console.log(process.env.cloudinaryCloudName);
    this.auth = app.auth();
    this.FacebookAuthProvider = app.auth.FacebookAuthProvider;
    this.TwitterAuthProvider = app.auth.TwitterAuthProvider;

<<<<<<< HEAD
    this.firestore = app.firestore();
  }
}

=======
    this.auth = app.auth();
    this.FacebookAuthProvider = app.auth.FacebookAuthProvider;
    this.TwitterAuthProvider = app.auth.TwitterAuthProvider;
    this.GoogleAuthProvider = app.auth.GoogleAuthProvider;

    this.firestore = app.firestore();
  }
}

>>>>>>> action_add
export default Firebase;
