import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import ViewTopic from "../../components/topics/ViewTopic";

interface TopicPageProps {
  category: string;
  id: string;
}

const TopicPage: NextPage<TopicPageProps> = props => {
  return (
    <UserProvider>
      <BraintreeProvider>
        <ViewTopic category={props.category} id={props.id} />
      </BraintreeProvider>
    </UserProvider>
  );
};

TopicPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default TopicPage;
