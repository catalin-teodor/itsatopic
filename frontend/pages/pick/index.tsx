import React from "react";
import { NextPage } from "next";
import ViewPick from "../../components/picks/ViewPick";
import { PickProvider } from "../../services/pick-service";

interface PickPageProps {
  category: string;
  id: string;
}

const PickPage: NextPage<PickPageProps> = props => {
  console.log("sal");
  return (
    <PickProvider>
      <ViewPick category={props.category} id={props.id} />
    </PickProvider>
  );
};

PickPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default PickPage;
