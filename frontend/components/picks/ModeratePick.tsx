import React, { useEffect, useState, ReactElement, useCallback } from "react";
import { usePick } from "../../services/pick-service";
import { useFirebase } from "../Firebase";
import { useDocument, useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { PickModel } from "../../models/pick";
import { KeyboardDatePicker } from "@material-ui/pickers";
import { Moment } from "moment";

const ModeratePick = (props: { category: string; id: string }) => {
  const firebase = useFirebase();
  const pickService = usePick();

  const [pick, setPick] = useState<PickModel>(null);
  const [endDate, setEndDate] = useState(new Date());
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

  if (pickError) {
    return <div>Error loading pick</div>;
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
    setEndDate(pick.endDate);
  }, [pickDoc]);

  let commentsElement: ReactElement;
  if (loadingComments) {
    commentsElement = <div>Loading comments...</div>;
  } else if (commentsError) {
    commentsElement = <div>Error loading comments</div>;
  } else {
    const widgets = commentsCollection.docs.map(comment => (
      <div key={comment.id}>
        <p>{comment.data()}</p>
      </div>
    ));
    commentsElement = <div>{widgets}</div>;
  }

  const changeEndDate = useCallback(
    (date: Moment) => {
      setEndDate(date.toDate());
    },
    [setEndDate]
  );

  const saveDate = useCallback(() => {
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
      .update({
        endDate
      });
  }, [endDate, pick]);

  return (
    <div>
      <h1>{pick.name}</h1>
      <div>
        <KeyboardDatePicker
          margin="normal"
          id="endDate"
          label="End date"
          value={endDate}
          onChange={changeEndDate}
          format="DD/MM/YYYY"
        ></KeyboardDatePicker>
      </div>
      <button onClick={saveDate}>Change date</button>
      {commentsElement}
    </div>
  );
};

export default ModeratePick;
