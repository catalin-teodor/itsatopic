import React, { useState, useContext } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";

const Categories = () => {
  const [categories, setCategories] = useState([]);

  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);

  const [snapshot, loading, error] = useCollection(
    firebase.firestore.collection(Collection.Categories)
  );

  const loadCategories = category => {
    let newCategories = [...categories, category];
    console.log(newCategories);
  };

  return (
    <div>
      {loading
        ? "loading"
        : snapshot.docs.map(doc => {
            loadCategories(doc.data());
          })}
    </div>
  );
};

export default Categories;
