import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Home from "../components/misc/Home";

const ProvidedHome = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <Home />
  </FirebaseContext.Provider>
);

export default ProvidedHome;
