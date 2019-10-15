import React, { useEffect, useState } from "react";
import { usePick } from "../../services/pick-service";
import { useFirebase } from "../Firebase";
import { useDocument, useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { PickModel } from "../../models/pick";

const ModeratePick = (props: { category: string; id: string }) => {
  const firebase = useFirebase();
  const pickService = usePick();

  const [pick, setPick] = useState<PickModel>(null);
  const [pickDoc, loadingPick, pickError] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
  );

  if (loadingPick) {
    return <div>Loading pick...</div>;
  }

  const [commentsCollection, loadingComments, commentsError] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
      .collection(Collection.Comments)
  );

  useEffect(() => {
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
  }, [pickDoc]);

  return (
    <div>
      <h1>{pick.name}</h1>
    </div>
  );
};

export default ModeratePick;
