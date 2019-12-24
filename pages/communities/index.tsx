import React, { ReactElement } from "react";
import { NextPage } from "next";
import Categories from "../../components/categories/Categories";
import Firebase, { FirebaseContext } from "../../components/Firebase";
import Category from "../../components/categories/Category";
import { CategoryProvider } from "../../services/category-service";

interface CategoriesProps {
  id?: string;
  startEdit: boolean;
}

const CategoriesPage: NextPage<CategoriesProps> = props => {
  let returnElement: ReactElement;

  if (props.id) {
    returnElement = <Category id={props.id}></Category>;
  } else {
    returnElement = <Categories startEdit={props.startEdit || false} />;
  }
  return (
    <FirebaseContext.Provider value={new Firebase()}>
      <CategoryProvider>{returnElement}</CategoryProvider>
    </FirebaseContext.Provider>
  );
};

CategoriesPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as any, startEdit: ctx.query.startEdit as any };
};

export default CategoriesPage;
