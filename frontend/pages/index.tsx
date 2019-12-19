import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Home from "../components/misc/Home";
import { UserProvider } from "../services/user-service";
import { PickProvider } from "../services/pick-service";
import PickHome from "../components/picks/PickHome";

const ProvidedHome = () => (
  // Use pick page until home is finished
  <FirebaseContext.Provider value={new Firebase()}>
    <UserProvider>
      <PickProvider>
        <PickHome />
      </PickProvider>
    </UserProvider>
  </FirebaseContext.Provider>
);

export default ProvidedHome;
