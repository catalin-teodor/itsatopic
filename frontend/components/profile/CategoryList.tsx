import React, { useCallback } from "react";
import CategoryCard from "./CategoryCard";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import { useCategory, CategoryProvider } from "../../services/category-service";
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

  if (categoriesAreLoading) {
    return <div>Loading,,,</div>;
  }

  if (categoriesError) {
    return <div>Error...</div>;
  }

  const categoryComponents = categorySnapshot.docs.map(doc => {
    const category = doc.data();
    if (category.members && category.members[user.uid]) {
      return (
        <CategoryCard
          category={category}
          key={doc.id}
          //onClick={() => toggleCategory(doc.data())}
        />
      );
    }
  });

  return (
    <div>
      <CategoryProvider>{categoryComponents}</CategoryProvider>
    </div>
  );
};

export default CategoryList;
