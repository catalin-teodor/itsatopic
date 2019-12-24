import React from "react";
import { NextPage } from "next";
import ViewPick from "../../components/picks/ViewPick";
import { PickProvider } from "../../services/pick-service";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import Collection from "../../Collection";
import { PickModel } from "../../models/pick";

import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import Firebase from "../../components/Firebase";

interface ViewPickPageProps {
  pick: PickModel;
}

const ViewPickPage: NextPage<ViewPickPageProps> = props => {
  return (
    <PickProvider>
      <UserProvider>
        <BraintreeProvider>
          <ViewPick initialPick={props.pick} />
        </BraintreeProvider>
      </UserProvider>
    </PickProvider>
  );
};

ViewPickPage.getInitialProps = async ctx => {
  const category = ctx.query.category as string;
  const id = ctx.query.id as string;

  // Run initializeApp
  const fb = new Firebase();
  const pickDoc = await app
    .firestore()
    .collection(Collection.Categories)
    .doc(category)
    .collection(Collection.Picks)
    .doc(id)
    .get();
  return { pick: pickDoc.data() as PickModel };
};

export default ViewPickPage;
