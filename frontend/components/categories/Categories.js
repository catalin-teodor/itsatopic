import React, { useState, useContext, useEffect } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { Image } from "cloudinary-react";

const Categories = () => {
  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);

  const [snapshot, loading, error] = useCollection(
    firebase.firestore.collection(Collection.Categories)
  );

  return (
    <div>
      {loading
        ? "loading"
        : JSON.stringify(snapshot.docs.map(doc => doc.data()))}

      <Image publicId="categories/Acoustics_avatar_jrfgtq" />
    </div>
  );
};

export default Categories;
