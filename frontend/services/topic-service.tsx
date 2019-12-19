import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";
import { TopicModel } from "../models/topic";
import { CommentModel } from "../models/comment";

const TopicContext = createContext(null);

interface TopicServiceHeader {
  createTopic: (data: CreateTopicHeader) => Promise<void>;
  getTopic: (data: firebase.firestore.DocumentSnapshot) => TopicModel;
  likeComment: (data: LikeCommentHeader) => Promise<void>;
}

export const TopicProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: TopicServiceHeader = {
    createTopic: props.createTopic || (data => createTopic(firebase, data)),
    getTopic: props.getTopic || (data => getTopic(data)),
    likeComment: props.likeComment || (data => likeComment(firebase, data))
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
  likeComment: PropType.func,
  children: PropType.any
};

export const useTopic = (): TopicServiceHeader => {
  return useContext(TopicContext);
};

interface CreateTopicHeader {
  category: string;
  name: string;
  pictures: string[];
  description: string;
}

const getTopic = (pickDoc: firebase.firestore.DocumentSnapshot): TopicModel => {
  const data = pickDoc.data() as TopicModel;

  if (!data) {
    return null;
  }

  if (!data.createdAt) {
    data.createdAt = new Date();
  } else if ((data.createdAt as any).toDate) {
    data.createdAt = (data.createdAt as any).toDate();
  } else {
    data.createdAt = new Date(data.createdAt);
  }

  if (!data.editedAt) {
    data.editedAt = new Date();
  } else if ((data.editedAt as any).toDate) {
    data.editedAt = (data.editedAt as any).toDate();
  } else {
    data.editedAt = new Date(data.editedAt);
  }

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
    associatedPickId: null,
    categoryId: data.category,
    createdAt: firebase.FieldValue.serverTimestamp() as any,
    editedAt: firebase.FieldValue.serverTimestamp() as any,
    description: data.description,
    creatorId: currentUser.uid,
    name: data.name,
    participants: {},
    pictures: data.pictures,
    participantCount: 0,
    id: topicRef.id
  };
  await topicRef.set(topicModel);
  return topicRef.id;
};

interface LikeCommentHeader {
  comment: CommentModel;
}

const likeComment = async (
  firebase: Firebase,
  data: LikeCommentHeader
): Promise<void> => {
  const currentUser = firebase.auth.currentUser;
  const isAlreadyLiking = Object.keys(data.comment.likes || {}).includes(
    currentUser.uid
  );
  const updateDoc = {};
  updateDoc[`likes.${currentUser.uid}`] = isAlreadyLiking
    ? firebase.FieldValue.delete()
    : true;

  const commentRef = firebase.firestore
    .collection(Collection.Categories)
    .doc(data.comment.category)
    .collection(Collection.Topics)
    .doc(data.comment.topicId)
    .collection(Collection.Comments)
    .doc(data.comment.id);
  return commentRef.update(updateDoc);
};
