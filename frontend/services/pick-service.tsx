import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";
import { PickModel, Currency } from "../models/pick";
import { TopicModel } from "../models/topic";

const PickContext = createContext(null);

interface PickServiceHeader {
  createPick: (data: CreatePickHeader) => Promise<void>;
  getPick: (pickDoc: firebase.firestore.DocumentSnapshot) => PickModel;
}

export const PickProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: PickServiceHeader = {
    createPick: props.createPick || (data => createPick(firebase, data)),
    getPick: props.getPick || (data => getPick(data))
  };

  return (
    <PickContext.Provider value={value}>{props.children}</PickContext.Provider>
  );
};

PickProvider.propTypes = {
  createPick: PropType.func,
  children: PropType.any
};

export const usePick = (): PickServiceHeader => {
  return useContext(PickContext);
};

interface CreatePickHeader {
  category: string;
  name: string;
  endDate: Date;
  currency: Currency;
  price: number;
  pictures: string[];
  description: string;
  minimumInterested: number;
  relatedTopicId?: string;
  relatedPicks?: { [pickId: string]: any };
}

const getPick = (pickDoc: firebase.firestore.DocumentSnapshot): PickModel => {
  const data = pickDoc.data();

  if (!data) {
    return null;
  }

  const endDate = data.endDate.toDate();
  const createDate = data.createDate.toDate();

  const pick = { ...data } as PickModel;
  pick.endDate = endDate;
  pick.createDate = createDate;
  return pick;
};

const createPick = async (
  firebase: Firebase,
  data: CreatePickHeader
): Promise<string> => {
  const pickRef = firebase.firestore
    .collection(Collection.Categories)
    .doc(data.category)
    .collection(Collection.Picks)
    .doc();
  const currentUser = firebase.auth.currentUser;

  let shouldAddPickIdToTopic = false;
  let relatedTopicId = data.relatedTopicId;
  if (!relatedTopicId) {
    const topicRef = firebase.firestore
      .collection(Collection.Categories)
      .doc(data.category)
      .collection(Collection.Topics)
      .doc();
    const topicModel: TopicModel = {
      associatedPickId: pickRef.id,
      categoryId: data.category,
      createdAt: firebase.FieldValue.serverTimestamp() as any,
      editedAt: firebase.FieldValue.serverTimestamp() as any,
      description: data.description,
      creatorId: currentUser.uid,
      name: data.name,
      participants: {},
      id: topicRef.id
    };
    await topicRef.set(topicModel);
    relatedTopicId = topicRef.id;
  } else {
    shouldAddPickIdToTopic = true;
  }

  const pickObj: PickModel = {
    name: data.name,
    description: data.description,
    endDate: data.endDate,
    currency: data.currency,
    price: data.price,
    pictures: data.pictures,
    id: pickRef.id,
    category: data.category,
    creatorId: currentUser.uid,
    vendorId: currentUser.uid,
    published: false,
    joined: {},
    minimumInterested: data.minimumInterested,
    relatedPicks: data.relatedPicks || {},
    relatedTopicId,
    createDate: firebase.FieldValue.serverTimestamp() as any
  };
  await pickRef.set(pickObj);
  if (shouldAddPickIdToTopic) {
    await firebase.firestore
      .collection(Collection.Categories)
      .doc(data.category)
      .collection(Collection.Topics)
      .doc(data.relatedTopicId)
      .update({
        associatedPickId: pickRef.id
      });
  }
  return pickRef.id;
};
