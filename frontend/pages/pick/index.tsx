import React from "react";
import { NextPage } from "next";
import ViewPick from "../../components/picks/ViewPick";
import Firebase, { FirebaseContext } from "../../components/Firebase";
import { PickProvider } from "../../services/pick-service";

interface PickPageProps {
  category: string;
  id: string;
}

const PickPage: NextPage<PickPageProps> = props => {
  return (
    <FirebaseContext.Provider value={new Firebase()}>
      <PickProvider>
        <ViewPick category={props.category} id={props.id} />
      </PickProvider>
    </FirebaseContext.Provider>
  );
};

PickPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default PickPage;
