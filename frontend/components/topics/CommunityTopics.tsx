import React from "react";
import { TopicProvider } from "../../services/topic-service";
import TopicList, { TopicSortOrder } from "./TopicList";

interface CommunityTopicsProps {
  category: string;
}

const CommunityTopics: React.FunctionComponent<CommunityTopicsProps> = props => {
  return (
    <TopicProvider>
      <TopicList category={props.category} sortOrder={TopicSortOrder.New} />
    </TopicProvider>
  );
};

export default CommunityTopics;
