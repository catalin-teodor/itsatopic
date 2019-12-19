import React from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import { useTopic } from "../../services/topic-service";
import TopicListitem from "./TopicListitem";
import NewTopic from "./NewTopic";

interface TopicListHeader {
  category: string;
}

const TopicList: React.FunctionComponent<TopicListHeader> = props => {
  const firebase = useFirebase();
  const topicProvider = useTopic();

  let firestoreRef: firebase.firestore.Query = firebase.firestore
    .collection(Collection.Categories)
    .doc(props.category)
    .collection(Collection.Topics);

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
      <TopicListitem
        key={topic.id}
        category={props.category}
        topic={topic}
      ></TopicListitem>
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
