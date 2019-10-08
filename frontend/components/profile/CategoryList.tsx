import React, { useCallback } from "react";
import CategoryCard from "./CategoryCard";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import { useCategory } from "../../services/category-service";
import { useAuthState } from "react-firebase-hooks/auth";
import { useCollection } from "react-firebase-hooks/firestore";

export const CategoryList: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const categoryProvider = useCategory();
  const [user] = useAuthState(firebase.auth);

  const [
    categorySnapshot,
    categoriesAreLoading,
    categoriesError
  ] = useCollection(firebase.firestore.collection(Collection.Categories));

  const addCategory = useCallback(
    category => {
      categoryProvider
        .subscribeToCategory(category)
        .then(() => console.log("success"))
        .catch(e => alert(e));
    },
    [categoryProvider]
  );

  const removeCategory = useCallback(
    category => {
      categoryProvider
        .unsubscribeFromCategory(category)
        .then(() => console.log("success"))
        .catch(e => alert(e));
    },
    [categoryProvider]
  );

  const toggleCategory = useCallback(
    category => {
      if (category.members && category.members[user.uid]) {
        return removeCategory(category);
      }
      return addCategory(category);
    },
    [user, removeCategory, addCategory]
  );

  if (categoriesAreLoading) {
    return <div>Loading,,,</div>;
  }

  if (categoriesError) {
    return <div>Error...</div>;
  }

  const categoryComponents = categorySnapshot.docs.map(doc => (
    <CategoryCard
      category={doc.data()}
      key={doc.id}
      onClick={() => toggleCategory(doc.data())}
    />
  ));

  return <div>{categoryComponents}</div>;
};

export default CategoryList;
