import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import SetUsername from "../components/login/SetUsername";

const SetUsernamePage = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <SetUsername></SetUsername>
  </FirebaseContext.Provider>
);

export default SetUsernamePage;
