import { makeStyles } from "@material-ui/styles";
import { Paper } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    position: "absolute",
    top: 60,
    padding: 15
  }
}));

const SearchResults = ({ children }) => {
  const classes = useStyles({});

  return <Paper className={classes.paper}>{children}</Paper>;
};

export default SearchResults;
