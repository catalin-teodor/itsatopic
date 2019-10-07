import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import EditProfile from "../components/profile/EditProfile";
import { UserProvider } from "../services/user-service";
import { CategoryProvider } from "../services/category-service";

const ProfilePage = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <UserProvider>
      <CategoryProvider>
        <EditProfile />
      </CategoryProvider>
    </UserProvider>
  </FirebaseContext.Provider>
);

export default ProfilePage;
