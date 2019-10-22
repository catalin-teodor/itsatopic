import React, { useState, useEffect, useCallback } from "react";
import { useFirebase } from "../Firebase";
import { useDocument } from "react-firebase-hooks/firestore";
import Link from "next/link";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";
import { Image } from "cloudinary-react";
import PickComments from "./PickComments";
import { Paper, TextField } from "@material-ui/core";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import { KeyboardDatePicker } from "@material-ui/pickers";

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
  const [canEdit] = usePermissions(UserRole.Moderator);

  const [nameField, setNameField] = useState(pick ? pick.name : "");
  const [endDateField, setEndDateField] = useState(
    pick ? pick.endDate : new Date()
  );

  const [nameHasError, setNameHasError] = useState(false);
  const [dateHasError, setDateHasError] = useState(false);

  const publishPick = useCallback(() => {
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .doc(props.id)
      .update({
        published: !pick.published
      });
  }, [firebase, pick]);

  useEffect(() => {
    if (loadingPick || pickError) {
      return;
    }
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
    setNameField(pick.name);
    setEndDateField(pick.endDate);
  }, [pickDoc]);

  if (loadingPick || !pick) {
    return <p>Loading...</p>;
  }

  if (pickError) {
    return <p>Error loading pick!</p>;
  }

  const photoElements = pick.pictures ? (
    pick.pictures.map(pictureId => (
      <Image key={pictureId} publicId={pictureId} height="256"></Image>
    ))
  ) : (
    <div></div>
  );

  return (
    <div>
      <Paper style={{ padding: 10 }}>
        <h1>{pick.name}</h1>
        <TextField
          id="pickName"
          label="Name"
          value={name}
          required
          error={nameHasError}
          helperText={
            nameHasError ? "Name must be at least 3 characters long." : null
          }
          onChange={event => setNameField(event.target.value)}
        ></TextField>

        <h4>End date: {pick.endDate.toDateString()}</h4>
        <KeyboardDatePicker
          margin="normal"
          required
          minDate={new Date()}
          id="endDate"
          label="End date"
          helperText={dateHasError ? "An end date must be provided." : null}
          value={endDateField}
          error={dateHasError}
          onChange={date => setEndDateField(date.toDate())}
          format="DD/MM/YYYY"
        ></KeyboardDatePicker>

        <h5>
          Price: {pick.price} {pick.currency}
        </h5>
        {canEdit ? (
          <button onClick={publishPick}>
            {pick.published ? "Unpublish" : "Publish"}
          </button>
        ) : (
          <></>
        )}
        <Link
          href={
            "/categories/" + props.category + "/picks/" + props.id + "/join"
          }
        >
          <p>Join this pick!</p>
        </Link>
      </Paper>
      {photoElements}
      <PickComments pick={pick}></PickComments>
    </div>
  );
};

export default ViewPick;
