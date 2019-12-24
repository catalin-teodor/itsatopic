import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";

const CategoryContext = createContext(null);

interface CategoryServiceHeader {
  subscribeToCategory: (category: any) => Promise<void>;
  unsubscribeFromCategory: (category: any) => Promise<void>;
}

export const CategoryProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: CategoryServiceHeader = {
    subscribeToCategory:
      props.subscribeToCategory ||
      (category => subscribeToCategory(firebase, category)),
    unsubscribeFromCategory:
      props.unsubscribeFromCategory ||
      (category => unsubscribeFromCategory(firebase, category))
  };

  return (
    <CategoryContext.Provider value={value}>
      {props.children}
    </CategoryContext.Provider>
  );
};

CategoryProvider.propTypes = {
  subscribeToCategory: PropType.func,
  unsubscribeFromCategory: PropType.func,
  children: PropType.any
};

export const useCategory = (): CategoryServiceHeader => {
  return useContext(CategoryContext);
};

/**
 * Unsubscribes the current user from the given category.
 *
 * @param {Firebase} firebase
 * @param {*} category
 *
 * @returns {Promise}
 */
const unsubscribeFromCategory = (
  firebase: Firebase,
  category: any
): Promise<any> => {
  const currentUser = firebase.auth.currentUser;
  const updateDoc = {};
  const userUpdateDoc = {};
  updateDoc[`members.${currentUser.uid}`] = firebase.FieldValue.delete();
  userUpdateDoc[`communities.${category.id}`] = firebase.FieldValue.delete();
  const batch = firebase.firestore.batch();
  batch.update(
    firebase.firestore.collection(Collection.Categories).doc(category.id),
    updateDoc
  );
  batch.update(
    firebase.firestore.collection(Collection.Users).doc(currentUser.uid),
    userUpdateDoc
  );
  return batch.commit();
};

/**
 * Subscribes the current user to the given category.
 *
 * @param {Firebase} firebase
 * @param {*} category
 *
 * @returns {Promise}
 */
const subscribeToCategory = (firebase: Firebase, category) => {
  const currentUser = firebase.auth.currentUser;
  const updateDoc = {};
  const userUpdateDoc = {};
  updateDoc[`members.${currentUser.uid}`] = true;
  userUpdateDoc[`communities.${category.id}`] = true;
  const batch = firebase.firestore.batch();
  batch.update(
    firebase.firestore.collection(Collection.Categories).doc(category.id),
    updateDoc
  );
  batch.update(
    firebase.firestore.collection(Collection.Users).doc(currentUser.uid),
    userUpdateDoc
  );
  return batch.commit();
};
