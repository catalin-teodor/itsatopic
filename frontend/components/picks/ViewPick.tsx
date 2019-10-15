import React, { useState, useEffect } from "react";
import { useFirebase } from "../Firebase";
import { useDocument, useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";

interface ViewPickHeader {
  category: string;
  id: string;
}

const ViewPick = (props: ViewPickHeader) => {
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
    return <p>Loading...</p>;
  }

  if (pickError) {
    return <p>Error loading pick!</p>;
  }

  useEffect(() => {
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
  }, [pickDoc]);

  const [commentCollection, loadingComments, commentError] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
      .collection(Collection.Comments)
  );

  let commentsElement: React.ReactElement;
  if (pick.enableComments) {
    if (loadingComments) {
      commentsElement = <p>Loading comments...</p>;
    }
    if (commentError) {
      commentsElement = <p>Error loading comments</p>;
    }
    let commentWidgets = commentCollection.docs.map(comment => (
      <div key={comment.id}>
        <p>{comment.data()}</p>
      </div>
    ));

    commentsElement = <div>{commentWidgets}</div>;
  } else {
    commentsElement = <p>Comments are disabled for this pick.</p>;
  }

  return (
    <div>
      <h1>{pick.name}</h1>
      {commentsElement}
    </div>
  );
};

export default ViewPick;
