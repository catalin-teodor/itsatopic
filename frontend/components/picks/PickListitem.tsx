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
      <li>
        <strong>{props.pick.name}</strong>
        <span>{props.pick.published ? "" : " - Unpublished"}</span>
      </li>
    </Link>
  );
};

export default PickListitem;
