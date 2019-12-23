import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import EditProfile from "../components/profile/EditProfile";
import { UserProvider } from "../services/user-service";

const ProfilePage = () => {
  const firebase = new Firebase();
  return (
    <FirebaseContext.Provider value={firebase}>
      <UserProvider>
        <EditProfile />
      </UserProvider>
    </FirebaseContext.Provider>
  );
};

export default ProfilePage;
