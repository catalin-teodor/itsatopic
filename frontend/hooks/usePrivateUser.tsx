import React from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../components/Firebase";
import { useDocument } from "react-firebase-hooks/firestore/";
import Collection from "../Collection";
import UserPrivate from "../models/user_private";

export const usePrivateUser = (): [UserPrivate, boolean, any] => {
  const firebase = useFirebase();
  const [user, loading, error] = useAuthState(firebase.auth);

  if (loading) {
    const [userDoc, userLoading, userError] = useDocument(null);
    return [null, true, null];
  }
  if (error) {
    return [null, false, error];
  }

  const [userDoc, userLoading, userError] = useDocument(
    firebase.firestore
      .collection(Collection.UserPrivate)
      .doc(user ? user.uid : "1")
  );

  if (userLoading || !userDoc) {
    return [null, true, null];
  }
  if (userError) {
    return [null, false, error];
  }

  return [userDoc.data() as UserPrivate, false, null];
};
