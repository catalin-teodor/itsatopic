import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { Typography, Container, Grid, makeStyles } from "@material-ui/core";
import PickListitem from "../picks/PickListitem";
import { useEffect } from "react";
import algoliasearch from "algoliasearch";
import { InstantSearch, Configure } from "react-instantsearch-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import HomePickHits from "./HomePickHits";

const useStyles = makeStyles(theme => ({
  gridContainer: {
    margin: 2
  }
}));

const Home: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const classes = useStyles({});

  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();
  const [picks, loadingPicks, errorPicks] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc("acoustics")
      .collection(Collection.Picks)
  );

  // useEffect(() => {

  // }, []);

  if (loadingCurrentUser) {
    return (
      <Container>
        <Typography variant="h6">Loading current user...</Typography>
      </Container>
    );
  }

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

  const searchClient = algoliasearch(
    process.env.algoliaAppId,
    process.env.algoliaApiKey
  );

  const communityQuery =
    currentUser && Object.keys(currentUser.communities).length > 0
      ? "category:" +
        Object.keys(currentUser.communities).reduce(
          (acc, newValue) => acc + `ORcategory:${newValue}`
        )
      : null;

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
            Most popular
          </Typography>
        </Grid>
      </Grid>

      <div className="container">
        <InstantSearch searchClient={searchClient} indexName="dev_picks">
          {communityQuery ? <Configure filters={communityQuery} /> : <></>}
          <HomePickHits></HomePickHits>
        </InstantSearch>
        {/* <div className="row">{pickArray}</div> */}
      </div>
    </Container>
  );
};

export default Home;
