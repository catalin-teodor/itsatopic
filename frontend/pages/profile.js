import React from "react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import EditProfile from "../components/profile/EditProfile";
import ViewProfile from "../components/profile/ViewProfile";
import { UserProvider } from "../services/user-service";
import { CategoryProvider } from "../services/category-service";

const ProfilePage = () => {
  const firebase = new Firebase();
  return (
    <FirebaseContext.Provider value={firebase}>
      <UserProvider>
        <CategoryProvider>
          <ViewProfile
            userId={
              firebase.auth.currentUser ? firebase.auth.currentUser.uid : null
            }
          />
        </CategoryProvider>
      </UserProvider>
    </FirebaseContext.Provider>
  );
};

export default ProfilePage;
