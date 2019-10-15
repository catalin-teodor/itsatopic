import React from "react";
import NewPick from "./NewPick";

interface CommunityPicksProps {
  category: string;
}

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  return <NewPick category={props.category} />;
};

export default CommunityPicks;
