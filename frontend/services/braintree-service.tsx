import React, { createContext, useContext } from "react";

import Firebase, { FirebaseContext } from "../components/Firebase";
import Collection from "../Collection";
import PropType from "prop-types";
import axios from "axios";

const BraintreeContext = createContext(null);

interface BraintreeProviderHeader {
  requestClientKey: () => Promise<string>;
  joinPick: (
    nonce: string,
    pickId: string,
    categoryId: string,
    billingAddressId: string,
    shippingAddressId: string
  ) => Promise<any>;
  leavePick: (pickId: string, categoryId: string) => Promise<any>;
}

export const BraintreeProvider = props => {
  const firebase = useContext(FirebaseContext);

  const value: BraintreeProviderHeader = {
    requestClientKey:
      props.requestClientKey || (() => requestClientKey(firebase)),
    joinPick:
      props.joinPick ||
      ((nonce, pickId, categoryId, billingAddressId, shippingAddressId) =>
        joinPick(
          firebase,
          nonce,
          pickId,
          categoryId,
          billingAddressId,
          shippingAddressId
        )),
    leavePick:
      props.leavePick ||
      ((pickId, categoryId) => leavePick(firebase, pickId, categoryId))
  };

  return (
    <BraintreeContext.Provider value={value}>
      {props.children}
    </BraintreeContext.Provider>
  );
};

BraintreeProvider.propTypes = {
  requestClientKey: PropType.func,
  joinPick: PropType.func,
  leavePick: PropType.func,
  children: PropType.any
};

export const useBraintree = (): BraintreeProviderHeader => {
  return useContext(BraintreeContext);
};

const requestClientKey = async (firebase: Firebase) => {
  const token = await firebase.auth.currentUser.getIdToken();
  const requestUrl = process.env.braintreeUrl;
  const key = await axios.post(requestUrl, {
    idToken: token
  });
  return key.data;
};

const joinPick = async (
  firebase: Firebase,
  nonce: string,
  pickId: string,
  categoryId: string,
  billingAddressId: string,
  shippingAddressId: string
) => {
  const token = await firebase.auth.currentUser.getIdToken();
  const requestUrl = process.env.joinPickUrl;
  return await axios.post(requestUrl, {
    idToken: token,
    nonce,
    pickId,
    categoryId,
    billingAddressId,
    shippingAddressId
  });
};

const leavePick = async (
  firebase: Firebase,
  pickId: string,
  categoryId: string
) => {
  const uid = firebase.auth.currentUser.uid;
  const res = await firebase.firestore
    .collection(Collection.Categories)
    .doc(categoryId)
    .collection(Collection.Picks)
    .doc(pickId)
    .collection(Collection.Joined)
    .where("userId", "==", uid)
    .get();
  res.forEach(r => r.ref.delete());
};
