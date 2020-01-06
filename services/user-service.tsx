import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";

const UserContext = createContext(null);

interface UserProviderHeader {
  currentUserQuery: () => any;
  signOut: () => Promise<void>;
}

export const UserProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: UserProviderHeader = {
    currentUserQuery:
      props.currentUserQuery || (() => currentUserQuery(firebase)),
    signOut: props.signOut || (() => signOut(firebase))
  };

  return (
    <UserContext.Provider value={value}>{props.children}</UserContext.Provider>
  );
};

UserProvider.propTypes = {
  currentUserQuery: PropType.func,
  signOut: PropType.func,
  children: PropType.any
};

export const useUser = (): UserProviderHeader => {
  return useContext(UserContext);
};

/**
 * Returns a reference to the current user's document.
 *
 * @param {Firebase} firebase
 * @returns {firebase.firestore.DocumentReference}
 */
const currentUserQuery = (firebase: Firebase) => {
  const currentUser = firebase.auth.currentUser;
  if (!currentUser) {
    return null;
  }

  return firebase.firestore.collection(Collection.Users).doc(currentUser.uid);
};

/**
 * Signs the user out
 *
 * @param {Firebase} firebase
 */
const signOut = async (firebase: Firebase): Promise<void> => {
  if (firebase.messaging) {
    const currentToken = await firebase.messaging.getToken();
    await firebase.messaging.deleteToken(currentToken);

    const updateDoc = {};
    updateDoc[
      `notificationTokens.${currentToken}`
    ] = firebase.FieldValue.delete();
    firebase.firestore
      .collection(Collection.UserPrivate)
      .doc(firebase.auth.currentUser.uid)
      .update(updateDoc);

    localStorage.removeItem("didTrySendingKey");
    localStorage.removeItem("didSendKey");
  }

  return firebase.auth.signOut();
};
