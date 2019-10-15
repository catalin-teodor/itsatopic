let admin = require("firebase-admin");
let servAcc = require("./priv_key.json");

admin.initializeApp({
  credential: admin.credential.cert(servAcc),
  databaseURL: "https://itsatopic-dev.firebaseio.com"
});

// Your server-manipulating code here
