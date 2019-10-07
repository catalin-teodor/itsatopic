import React, { useState, useEffect, useContext, useCallback } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useCollection, useDocument } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";

const EditProfile = () => {
  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [
    collectionSnapshot,
    collectionsLoading,
    collectionError
  ] = useCollection(firebase.firestore.collection(Collection));

  const addCategory = useCallback(
    category => {
      setSelectedCategories([...selectedCategories, category]);
    },
    [selectedCategories]
  );

  const removeCategory = useCallback(
    category => {
      setSelectedCategories(selectedCategories.filter(cat => category !== cat));
    },
    [selectedCategories]
  );
};

export default EditProfile;
