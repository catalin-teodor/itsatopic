import React from "react";
import { NextPage } from "next";
import ViewPick from "../../components/picks/ViewPick";
import { PickProvider } from "../../services/pick-service";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";

interface ViewPickPageProps {
  category: string;
  id: string;
}

const ViewPickPage: NextPage<ViewPickPageProps> = props => {
  return (
    <PickProvider>
      <UserProvider>
        <BraintreeProvider>
          <ViewPick category={props.category} id={props.id} />
        </BraintreeProvider>
      </UserProvider>
    </PickProvider>
  );
};

ViewPickPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default ViewPickPage;
