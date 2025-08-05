import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { Typography, Container, Grid, makeStyles } from "@material-ui/core";
import PickListitem from "../picks/PickListitem";

const useStyles = makeStyles(theme => ({
  gridContainer: {
    margin: 2
  }
}));

const Home: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const classes = useStyles({});
  const [picks, loadingPicks, errorPicks] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc("acoustics")
      .collection(Collection.Picks)
  );

  if (loadingPicks) {
    return (
      <Container>
        <Typography variant="h6">Loading picks...</Typography>
      </Container>
    );
  }

  if (errorPicks) {
    return (
      <Container>
        <Typography variant="h6">Error loading picks</Typography>
      </Container>
    );
  }

  const pickArray = picks.docs.map(doc => {
    return <PickListitem key={doc.id} pick={doc.data() as any}></PickListitem>;
  });

  return (
    <Container>
      <Grid container spacing={6} className={classes.gridContainer}>
        <Grid item>
          <Typography variant="subtitle1" component="h3">
            Your feed
          </Typography>
        </Grid>
        <Grid item>
          <Typography variant="subtitle1" component="h3" color="textSecondary">
            New
          </Typography>
        </Grid>
        <Grid item>
          <Typography variant="subtitle1" component="h3" color="textSecondary">
            Cele mai populare
          </Typography>
        </Grid>
      </Grid>

      <div className="container">
        <div className="row">{pickArray}</div>
      </div>
    </Container>
  );
};

export default Home;
