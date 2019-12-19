import React from "react";
import CategoryCard from "../categories/CategoryCard";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import { CategoryProvider } from "../../services/category-service";
import { useAuthState } from "react-firebase-hooks/auth";
import { useCollection } from "react-firebase-hooks/firestore";
import Container from "@material-ui/core/Container";

export const CategoryList: React.FunctionComponent = () => {
  const firebase = useFirebase();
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
        <CategoryCard isEditing={false} category={category} key={doc.id} />
      );
    }
  });

  return (
    <Container>
      <CategoryProvider>{categoryComponents}</CategoryProvider>
    </Container>
  );
};

export default CategoryList;
