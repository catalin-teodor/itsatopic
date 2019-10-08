import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";

const UserContext = createContext(null);

/**
 *
 * @callback currentUserQuery
 * @param {Firebase} firebase
 */
export const UserProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value = {
    currentUserQuery:
      props.currentUserQuery || (() => currentUserQuery(firebase))
  };

  return (
    <UserContext.Provider value={value}>{props.children}</UserContext.Provider>
  );
};

UserProvider.propTypes = {
  currentUserQuery: PropType.func,
  children: PropType.any
};

/**
 * @returns {({
 *  currentUserQuery: currentUserQuery
 * })}
 */
export const useUser = () => {
  return useContext(UserContext);
};

/**
 * Returns a reference to the current user's document.
 *
 * @param {Firebase} firebase
 * @returns {firebase.firestore.DocumentReference}
 */
const currentUserQuery = firebase => {
  const currentUser = firebase.auth.currentUser;
  if (!currentUser) {
    return null;
  }

  return firebase.firestore.collection(Collection.Users).doc(currentUser.uid);
};
