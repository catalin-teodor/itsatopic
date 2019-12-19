import React from "react";
import { useFirebase } from "../Firebase";
import { usePick } from "../../services/pick-service";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import PickListitem from "./PickListitem";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";

export enum PickSortOrder {
  New,
  Popular
}

interface PickListHeader {
  category?: string;
  sortOrder: PickSortOrder;
}

const PickList: React.FunctionComponent<PickListHeader> = props => {
  const firebase = useFirebase();
  const pickProvider = usePick();

  const [hasModeratorPermissions] = usePermissions(UserRole.Moderator);
  const orderField =
    props.sortOrder == PickSortOrder.New ? "createDate" : "likeCount";

  let firestoreRef: firebase.firestore.Query;

  if (props.category) {
    firestoreRef = firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
      .orderBy(orderField, "desc");
  } else {
    firestoreRef = firebase.firestore
      .collectionGroup(Collection.Picks)
      .orderBy(orderField, "desc");
  }

  if (!hasModeratorPermissions) {
    firestoreRef = firestoreRef.where("published", "==", true);
  }
  const [picks, loadingPicks, errorPicks] = useCollection(firestoreRef);

  if (loadingPicks) {
    return <p>Loading...</p>;
  }

  if (errorPicks) {
    console.log(errorPicks.message);
    return <p>Error loading picks.</p>;
  }

  const pickElements = picks.docs.map(pickDoc => {
    const pick = pickProvider.getPick(pickDoc);
    return (
      <PickListitem
        key={pick.id}
        category={props.category}
        pick={pick}
      ></PickListitem>
    );
  });
  return (
    <div className="container">
      <div className="row">{pickElements}</div>
    </div>
  );
};

export default PickList;
