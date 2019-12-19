import React from "react";
import { useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../components/Firebase";
import { useDocument } from "react-firebase-hooks/firestore/";
import Collection from "../Collection";
import { UserModel } from "../models/user";

export const useCurrentUser = (): [UserModel, boolean, any] => {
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
    firebase.firestore.collection(Collection.Users).doc(user ? user.uid : "1")
  );

  if (userLoading || !userDoc || userDoc === undefined) {
    return [null, true, null];
  }
  if (userError) {
    return [null, false, error];
  }

  return [userDoc.data() as UserModel, false, null];
};
