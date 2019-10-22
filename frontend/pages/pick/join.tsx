import React from "react";
import { NextPage } from "next";
import JoinPick from "../../components/picks/JoinPick";
import { PickProvider } from "../../services/pick-service";
import { UserProvider } from "../../services/user-service";

interface JoinPageProps {
  category: string;
  id: string;
}

const JoinPage: NextPage<JoinPageProps> = props => {
  console.log("asd");
  return (
    <PickProvider>
      <UserProvider>
        <JoinPick category={props.category} id={props.id} />
      </UserProvider>
    </PickProvider>
  );
};

JoinPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default JoinPage;
