import React, { useState, useContext, useEffect } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import Link from "next/link";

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
      <br />
      <Link href="/categories/add">add new category</Link>
    </div>
  );
};

export default Categories;
