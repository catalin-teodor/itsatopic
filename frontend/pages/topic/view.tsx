import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import ViewTopic from "../../components/topics/ViewTopic";
import { TopicProvider } from "../../services/topic-service";

interface ViewTopicPageProps {
  category: string;
  id: string;
}

const ViewTopicPage: NextPage<ViewTopicPageProps> = props => {
  return (
    <UserProvider>
      <BraintreeProvider>
        <TopicProvider>
          <ViewTopic
            category={props.category || "acoustics"}
            id={props.id}
          ></ViewTopic>
        </TopicProvider>
      </BraintreeProvider>
    </UserProvider>
  );
};

ViewTopicPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default ViewTopicPage;
