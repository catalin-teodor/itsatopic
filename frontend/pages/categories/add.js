import React from "react";
import AddCategory from "../../components/categories/AddCategory";
import Firebase, { FirebaseContext } from "../../components/Firebase";

const CategoriesPage = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <AddCategory />
  </FirebaseContext.Provider>
);

export default CategoriesPage;
