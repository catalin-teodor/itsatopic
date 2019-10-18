import React, { useCallback } from "react";
import { PickModel } from "../../models/pick";
import Link from "next/link";

interface PickListitemHeader {
  pick: PickModel;
  category: string;
}

const PickListitem: React.FunctionComponent<PickListitemHeader> = props => {
  return (
    <Link href={`/categories/${props.category}/picks/${props.pick.id}`}>
      <h3>{props.pick.name}</h3>
    </Link>
  );
};

export default PickListitem;
