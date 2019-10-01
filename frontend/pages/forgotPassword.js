import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import ForgotPassword from "../components/login/ForgotPassword";

const ForgotPasswordPage = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <ForgotPassword></ForgotPassword>
  </FirebaseContext.Provider>
);

export default ForgotPasswordPage;
