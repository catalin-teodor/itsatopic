import React from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import { useTopic } from "../../services/topic-service";
import TopicListItem from "./TopicListitem";
import NewTopic from "./NewTopic";

export enum TopicSortOrder {
  New,
  Popular
}

interface TopicListHeader {
  category?: string;
  sortOrder: TopicSortOrder;
}

const TopicList: React.FunctionComponent<TopicListHeader> = props => {
  const firebase = useFirebase();
  const topicProvider = useTopic();

  const orderField =
    props.sortOrder == TopicSortOrder.New ? "createdAt" : "participantCount";

  let firestoreRef: firebase.firestore.Query;
  if (props.category) {
    firestoreRef = firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Topics)
      .orderBy(orderField, "desc");
  } else {
    firestoreRef = firebase.firestore
      .collectionGroup(Collection.Topics)
      .orderBy(orderField, "desc");
  }

  const [topics, loadingTopics, errorTopics] = useCollection(firestoreRef);

  if (loadingTopics) {
    return <p>Loading...</p>;
  }

  if (errorTopics) {
    return <p>Error loading topics.</p>;
  }

  const topicElements = topics.docs.map(topicDoc => {
    const topic = topicProvider.getTopic(topicDoc);
    return (
      <TopicListItem
        key={topic.id}
        category={props.category}
        topic={topic}
      ></TopicListItem>
    );
  });
  return (
    <div className="container">
      <div className="row">
        <NewTopic />
      </div>
      <div className="row">{topicElements}</div>
    </div>
  );
};

export default TopicList;
