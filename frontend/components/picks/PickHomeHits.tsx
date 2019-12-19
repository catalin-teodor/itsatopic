import { connectHits } from "react-instantsearch-dom";
import { PickModel } from "../../models/pick";
import PickListitem from "./PickListitem";

const PickHomeHits = ({ hits }) => {
  const picks = hits as PickModel[];
  const pickWidgets = picks.map(pick => (
    <PickListitem
      key={pick.id}
      pick={pick}
      category={pick.category}
    ></PickListitem>
  ));

  return <div className="row">{pickWidgets}</div>;
};

export default connectHits(PickHomeHits);
