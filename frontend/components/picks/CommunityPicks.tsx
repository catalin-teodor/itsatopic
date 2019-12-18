import React from "react";
import NewPick from "./NewPick";
import { PickProvider } from "../../services/pick-service";
import PickList from "./PickList";
import { makeStyles } from "@material-ui/core";

interface CommunityPicksProps {
  category: string;
}

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  return (
    <PickProvider>
      <PickList category={props.category} />
    </PickProvider>
  );
};

export default CommunityPicks;
