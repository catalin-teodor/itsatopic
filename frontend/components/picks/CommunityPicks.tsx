import React from "react";
import NewPick from "./NewPick";
import { PickProvider } from "../../services/pick-service";
import PickList from "./PickList";
import { makeStyles } from "@material-ui/core";

interface CommunityPicksProps {
  category: string;
}

const useStyles = makeStyles(theme => ({
  newPickButton: {
    margin: theme.spacing(2)
  }
}));

const CommunityPicks: React.FunctionComponent<CommunityPicksProps> = props => {
  const classes = useStyles({});

  return (
    <PickProvider>
      <div className={classes.newPickButton}>
        <NewPick category={props.category} />
      </div>
      <PickList category={props.category} />
    </PickProvider>
  );
};

export default CommunityPicks;
