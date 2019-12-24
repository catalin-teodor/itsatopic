import { Typography, Container, Grid, makeStyles } from "@material-ui/core";
import { useState } from "react";
import algoliasearch from "algoliasearch";
import { InstantSearch, Configure } from "react-instantsearch-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import PickHomeHits from "./PickHomeHits";
import PickList, { PickSortOrder } from "./PickList";
import { PickProvider } from "../../services/pick-service";

const useStyles = makeStyles(theme => ({
  gridContainer: {
    margin: 2
  }
}));

enum PickTabs {
  Feed,
  New,
  Popular
}

const TabPanel = props => {
  const { searchClient, indexName, communityQuery, value, ...other } = props;
  switch (value) {
    case PickTabs.Feed:
      return (
        <div className="container">
          <InstantSearch searchClient={searchClient} indexName={indexName}>
            {communityQuery ? <Configure filters={communityQuery} /> : <></>}
            <PickHomeHits></PickHomeHits>
          </InstantSearch>
        </div>
      );
    case PickTabs.New:
      return <PickList sortOrder={PickSortOrder.New} />;
    case PickTabs.Popular:
      return <PickList sortOrder={PickSortOrder.Popular} />;
  }
  return (
    <div className="container">
      <InstantSearch searchClient={searchClient} indexName={indexName}>
        {communityQuery ? <Configure filters={communityQuery} /> : <></>}
        <PickHomeHits></PickHomeHits>
      </InstantSearch>
    </div>
  );
};

const PickHome: React.FunctionComponent = () => {
  const classes = useStyles({});

  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();
  const [currentTab, setCurrentTab] = useState(PickTabs.Feed);

  if (loadingCurrentUser) {
    return (
      <Container>
        <Typography variant="h6">Loading current user...</Typography>
      </Container>
    );
  }

  const searchClient = algoliasearch(
    process.env.algoliaAppId,
    process.env.algoliaApiKey
  );

  const communityQuery =
    currentUser && Object.keys(currentUser.communities || {}).length > 0
      ? "category:" +
        Object.keys(currentUser.communities).reduce(
          (acc, newValue) => acc + ` OR category:${newValue}`
        )
      : null;

  return (
    <Container>
      <Grid container spacing={6} className={classes.gridContainer}>
        <Grid item onClick={() => setCurrentTab(PickTabs.Feed)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={currentTab == PickTabs.Feed ? "initial" : "textSecondary"}
          >
            Your feed
          </Typography>
        </Grid>
        <Grid item onClick={() => setCurrentTab(PickTabs.New)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={currentTab == PickTabs.New ? "initial" : "textSecondary"}
          >
            New
          </Typography>
        </Grid>
        <Grid item onClick={() => setCurrentTab(PickTabs.Popular)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={currentTab == PickTabs.Popular ? "initial" : "textSecondary"}
          >
            Most popular
          </Typography>
        </Grid>
      </Grid>
      <PickProvider>
        <TabPanel
          value={currentTab}
          searchClient={searchClient}
          indexName={process.env.algoliaPickIndex}
          communityQuery={communityQuery}
        />
      </PickProvider>
    </Container>
  );
};

export default PickHome;
