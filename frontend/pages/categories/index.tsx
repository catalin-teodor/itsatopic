import React, { ReactElement } from "react";
import { NextPage } from "next";
import Categories from "../../components/categories/Categories";
import Firebase, { FirebaseContext } from "../../components/Firebase";
import Category from "../../components/categories/Category";

interface CategoriesProps {
  id?: string;
}

const CategoriesPage: NextPage<CategoriesProps> = props => {
  let returnElement: ReactElement;

  if (props.id) {
    returnElement = <Category id={props.id}></Category>;
  } else {
    returnElement = <Categories />;
  }
  return (
    <FirebaseContext.Provider value={new Firebase()}>
      {returnElement}
    </FirebaseContext.Provider>
  );
};

CategoriesPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as any };
};

export default CategoriesPage;
