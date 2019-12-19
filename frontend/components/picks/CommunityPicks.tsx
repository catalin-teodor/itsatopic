import React from "react";
import { PickProvider } from "../../services/pick-service";
import PickList, { PickSortOrder } from "./PickList";

interface CommunityPicksProps {
  category: string;
}

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  return (
    <PickProvider>
      <PickList category={props.category} sortOrder={PickSortOrder.New} />
    </PickProvider>
  );
};

export default CommunityPicks;
