import { Typography, Container, Grid, makeStyles } from "@material-ui/core";
import { useState } from "react";
import algoliasearch from "algoliasearch";
import { InstantSearch, Configure } from "react-instantsearch-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import TopicHomeHits from "./TopicHomeHits";
import TopicList, { TopicSortOrder } from "./TopicList";
import NewTopic from "./NewTopic";

const useStyles = makeStyles(theme => ({
  gridContainer: {
    margin: 2
  }
}));

enum TopicTabs {
  Feed,
  New,
  Popular
}

const TabPanel = props => {
  const { searchClient, indexName, communityQuery, value, ...other } = props;
  switch (value) {
    case TopicTabs.Feed:
      return (
        <div className="container">
          <InstantSearch searchClient={searchClient} indexName={indexName}>
            {communityQuery ? <Configure filters={communityQuery} /> : <></>}
            <div className="container">
              <div className="row">
                <NewTopic />
              </div>
              <div className="row">
                <TopicHomeHits />
              </div>
            </div>
          </InstantSearch>
        </div>
      );
    case TopicTabs.New:
      return <TopicList sortOrder={TopicSortOrder.New} />;
    case TopicTabs.Popular:
      return <TopicList sortOrder={TopicSortOrder.Popular} />;
  }
  return (
    <div className="container">
      <InstantSearch searchClient={searchClient} indexName={indexName}>
        {communityQuery ? <Configure filters={communityQuery} /> : <></>}
        <TopicHomeHits />
      </InstantSearch>
    </div>
  );
};

const TopicHome: React.FunctionComponent = () => {
  const classes = useStyles({});

  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();
  const [currentTab, setCurrentTab] = useState(TopicTabs.Feed);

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
      ? "categoryId:" +
        Object.keys(currentUser.communities).reduce(
          (acc, newValue) => acc + ` OR categoryId:${newValue}`
        )
      : null;

  return (
    <Container>
      <Grid container spacing={6} className={classes.gridContainer}>
        <Grid item onClick={() => setCurrentTab(TopicTabs.Feed)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={currentTab == TopicTabs.Feed ? "initial" : "textSecondary"}
          >
            Your feed
          </Typography>
        </Grid>
        <Grid item onClick={() => setCurrentTab(TopicTabs.New)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={currentTab == TopicTabs.New ? "initial" : "textSecondary"}
          >
            New
          </Typography>
        </Grid>
        <Grid item onClick={() => setCurrentTab(TopicTabs.Popular)}>
          <Typography
            variant="subtitle1"
            component="h3"
            color={
              currentTab == TopicTabs.Popular ? "initial" : "textSecondary"
            }
          >
            Most popular
          </Typography>
        </Grid>
      </Grid>
      <TabPanel
        value={currentTab}
        searchClient={searchClient}
        indexName={process.env.algoliaTopicIndex}
        communityQuery={communityQuery}
      />
    </Container>
  );
};

export default TopicHome;
