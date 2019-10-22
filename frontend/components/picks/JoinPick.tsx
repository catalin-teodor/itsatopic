import React, { useState, useEffect } from "react";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useCollection, useDocument } from "react-firebase-hooks/firestore";
import Link from "next/link";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";

interface JoinPickHeader {
  category: string;
  id: string;
}

const JoinPick = (props: JoinPickHeader) => {
  const firebase = useFirebase();
  const pickService = usePick();
  const [pick, setPick] = useState<PickModel>(null);

  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();

  const [pickDoc, loadingPick, pickError] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
  );

  useEffect(() => {
    if (loadingPick || pickError) {
      return;
    }
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
  }, [pickDoc]);

  const [adresses, loadingAdresses, adressesError] = useCollection(
    currentUser
      ? firebase.firestore
          .collection(Collection.Users)
          .doc(currentUser.id)
          .collection(Collection.Adresses)
      : null
  );
  const [cards, loadingCards, cardsError] = useCollection(
    currentUser
      ? firebase.firestore
          .collection(Collection.Users)
          .doc(currentUser.id)
          .collection(Collection.Cards)
      : null
  );

  if (loadingPick || !pickDoc || !pick) {
    return <p>Loading...</p>;
  }

  if (pickError) {
    return <p>Error loading the user!</p>;
  }

  return (
    <div>
      <h1>Join {pick.name}</h1>
      <h2>
        Adress:{" "}
        {adresses
          ? adresses.docs.map(adress => {
              let data = adress.data();
              return data.street;
            })
          : ""}
      </h2>
      <h2>Card:</h2>
    </div>
  );
};

export default JoinPick;
