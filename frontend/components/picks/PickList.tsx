import React from "react";
import { useFirebase } from "../Firebase";
import { usePick } from "../../services/pick-service";
import { useCollection } from "react-firebase-hooks/firestore/";
import Collection from "../../Collection";
import PickListitem from "./PickListitem";

interface PickListHeader {
  category: string;
}

const PickList: React.FunctionComponent<PickListHeader> = props => {
  const firebase = useFirebase();
  const pickProvider = usePick();
  const [picks, loadingPicks, errorPicks] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.category)
      .collection(Collection.Picks)
  );

  if (loadingPicks) {
    return <p>Loading...</p>;
  }

  if (errorPicks) {
    return <p>Error loading picks.</p>;
  }

  const pickElements = picks.docs.map(pickDoc => {
    const pick = pickProvider.getPick(pickDoc);
    return (
      <PickListitem
        category={props.category}
        pick={pick}
        key={pick.id}
      ></PickListitem>
    );
  });
  return <div>{pickElements}</div>;
};

export default PickList;
