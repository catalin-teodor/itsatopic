import React from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import { Grid } from "@material-ui/core";
import { useTopic } from "../../services/topic-service";
import TopicListitem from "./TopicListitem";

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
      <Grid item key={topic.id}>
        <TopicListitem category={props.category} topic={topic}></TopicListitem>
      </Grid>
    );
  });
  return <Grid container>{topicElements}</Grid>;
};

export default TopicList;
