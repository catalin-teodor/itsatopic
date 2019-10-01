import React from "react";
import Categories from "../../components/categories/Categories";
import Firebase, { Fir ebaseContext } from "../../components/Firebase";

const CategoriesPage = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <Categories />
  </FirebaseContext.Provider>
);

export default CategoriesPage;
