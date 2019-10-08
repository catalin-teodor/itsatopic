import React from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import CategoryCard from "../profile/CategoryCard";
import Link from "next/link";

const Categories = () => {
  const firebase = useFirebase();

  const [snapshot, loading, error] = useCollection(
    firebase.firestore.collection(Collection.Categories)
  );

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error...</div>;
  }

  const categoryWidgets = snapshot.docs.map(category => (
    <Link key={category.id} href={"categories/" + category.id}>
      <CategoryCard category={category.data()}></CategoryCard>
    </Link>
  ));

  return (
    <div>
      <h1>Choose your community</h1>
      <div>{categoryWidgets}</div>
    </div>
  );
};

export default Categories;
