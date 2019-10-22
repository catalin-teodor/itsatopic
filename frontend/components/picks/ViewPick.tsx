import React, { useState, useEffect } from "react";
import { useFirebase } from "../Firebase";
import { useDocument } from "react-firebase-hooks/firestore";
import Link from "next/link";
import Collection from "../../Collection";
import { usePick } from "../../services/pick-service";
import { PickModel } from "../../models/pick";
import { Image } from "cloudinary-react";
import PickComments from "./PickComments";
import { Paper } from "@material-ui/core";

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

  useEffect(() => {
    if (loadingPick || pickError) {
      return;
    }
    const pick = pickService.getPick(pickDoc);
    setPick(pick);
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
<<<<<<< HEAD
      <h1>{pick.name}</h1>
      <Link
        href={"/categories/" + props.category + "/picks/" + props.id + "/join"}
      >
        <p>Join this pick!</p>
      </Link>
=======
      <Paper style={{ padding: 10 }}>
        <h1>{pick.name}</h1>
        <h4>End date: {pick.endDate.toDateString()}</h4>
        <h5>
          Price: {pick.price} {pick.currency}
        </h5>
      </Paper>
      {photoElements}
>>>>>>> 7553117777448e1ba71f268f11d271972d2b45a4
      <PickComments pick={pick}></PickComments>
    </div>
  );
};

export default ViewPick;
