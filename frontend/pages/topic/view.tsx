import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import ViewTopic from "../../components/topics/ViewTopic";
import { TopicProvider } from "../../services/topic-service";

import app from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import { TopicModel } from "../../models/topic";
import Collection from "../../Collection";
import Firebase from "../../components/Firebase";

interface ViewTopicPageProps {
  topic: TopicModel;
}

const ViewTopicPage: NextPage<ViewTopicPageProps> = props => {
  return (
    <UserProvider>
      <BraintreeProvider>
        <TopicProvider>
          <ViewTopic initialTopic={props.topic}></ViewTopic>
        </TopicProvider>
      </BraintreeProvider>
    </UserProvider>
  );
};

ViewTopicPage.getInitialProps = async ctx => {
  const category = ctx.query.category as string;
  const id = ctx.query.id as string;

  // Run initializeApp
  const fb = new Firebase();
  const topic = await app
    .firestore()
    .collection(Collection.Categories)
    .doc(category)
    .collection(Collection.Topics)
    .doc(id)
    .get();
  return { topic: topic.data() as TopicModel };
};

export default ViewTopicPage;
