import React from "react";
import { NextPage } from "next";
import { UserProvider } from "../../services/user-service";
import { BraintreeProvider } from "../../services/braintree-service";
import { TopicProvider } from "../../services/topic-service";
import TopicHome from "../../components/topics/TopicHome";

const TopicPage: NextPage = () => {
  return (
    <UserProvider>
      <BraintreeProvider>
        <TopicProvider>
          <TopicHome />
        </TopicProvider>
      </BraintreeProvider>
    </UserProvider>
  );
};

export default TopicPage;
