import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Home from "../components/misc/Home";
import { UserProvider } from "../services/user-service";
import { PickProvider } from "../services/pick-service";

const ProvidedHome = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <UserProvider>
      <PickProvider>
        <Home />
      </PickProvider>
    </UserProvider>
  </FirebaseContext.Provider>
);

export default ProvidedHome;
