import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import ViewTopic from "../../components/topics/ViewTopic";
import TopicList from "../../components/topics/TopicList";
import { TopicProvider } from "../../services/topic-service";

interface TopicPageProps {
  category: string;
  id: string;
}

const TopicPage: NextPage<TopicPageProps> = props => {
  return (
    <UserProvider>
      <BraintreeProvider>
        <TopicProvider>
          <TopicList category={props.category || "acoustics"}></TopicList>
        </TopicProvider>
      </BraintreeProvider>
    </UserProvider>
  );
};

TopicPage.getInitialProps = async ctx => {
  return { id: ctx.query.id as string, category: ctx.query.category as string };
};

export default TopicPage;
