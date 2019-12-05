import React from "react";
import { useFirebase } from "../Firebase";
import { usePick } from "../../services/pick-service";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import PickListitem from "./PickListitem";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import { Grid } from "@material-ui/core";

interface PickListHeader {
  category: string;
}

const PickList: React.FunctionComponent<PickListHeader> = props => {
  const firebase = useFirebase();
  const pickProvider = usePick();

  const [hasModeratorPermissions] = usePermissions(UserRole.Moderator);

  let firestoreRef: firebase.firestore.Query = firebase.firestore
    .collection(Collection.Categories)
    .doc(props.category)
    .collection(Collection.Picks);

  if (!hasModeratorPermissions) {
    firestoreRef = firestoreRef.where("published", "==", true);
  }
  const [picks, loadingPicks, errorPicks] = useCollection(firestoreRef);

  if (loadingPicks) {
    return <p>Loading...</p>;
  }

  if (errorPicks) {
    return <p>Error loading picks.</p>;
  }

  const pickElements = picks.docs.map(pickDoc => {
    const pick = pickProvider.getPick(pickDoc);
    return (
      <Grid item key={pick.id}>
        <PickListitem category={props.category} pick={pick}></PickListitem>
      </Grid>
    );
  });
  return <Grid container>{pickElements}</Grid>;
};

export default PickList;
