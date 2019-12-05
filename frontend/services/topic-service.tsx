import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";
import { TopicModel } from "../models/topic";

const TopicContext = createContext(null);

interface TopicServiceHeader {
  createTopic: (data: CreateTopicHeader) => Promise<void>;
  getTopic: (data: firebase.firestore.DocumentSnapshot) => TopicModel;
}

export const TopicProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: TopicServiceHeader = {
    createTopic: props.createTopic || (data => createTopic(firebase, data)),
    getTopic: props.getTopic || (data => getTopic(data))
  };

  return (
    <TopicContext.Provider value={value}>
      {props.children}
    </TopicContext.Provider>
  );
};

TopicProvider.propTypes = {
  createTopic: PropType.func,
  getTopic: PropType.func,
  children: PropType.any
};

export const useTopic = (): TopicServiceHeader => {
  return useContext(TopicContext);
};

interface CreateTopicHeader {
  category: string;
  name: string;
  endDate: Date;
  price: number;
  pictures: string[];
  description: string;
}

const getTopic = (pickDoc: firebase.firestore.DocumentSnapshot): TopicModel => {
  const data = pickDoc.data() as TopicModel;

  if (!data) {
    return null;
  }

  data.createdAt = (data.createdAt as any).toDate();
  data.editedAt = (data.editedAt as any).toDate();
  return data;
};

const createTopic = async (
  firebase: Firebase,
  data: CreateTopicHeader
): Promise<string> => {
  const topicRef = firebase.firestore
    .collection(Collection.Categories)
    .doc(data.category)
    .collection(Collection.Topics)
    .doc();
  const currentUser = firebase.auth.currentUser;

  const topicModel: TopicModel = {
    associatedPickId: topicRef.id,
    categoryId: data.category,
    createdAt: firebase.FieldValue.serverTimestamp() as any,
    editedAt: firebase.FieldValue.serverTimestamp() as any,
    description: data.description,
    creatorId: currentUser.uid,
    name: data.name,
    participants: {},
    pictures: data.pictures,
    id: topicRef.id
  };
  await topicRef.set(topicModel);
  return topicRef.id;
};
