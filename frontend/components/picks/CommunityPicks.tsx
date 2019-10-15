import React from "react";
import NewPick from "./NewPick";
import { PickProvider } from "../../services/pick-service";

interface CommunityPicksProps {
  category: string;
}

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  return (
    <PickProvider>
      <NewPick category={props.category} />
    </PickProvider>
  );
};

export default CommunityPicks;
