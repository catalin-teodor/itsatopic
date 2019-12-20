import React from "react";
import {
  InstantSearch,
  Hits,
  Index,
  connectStateResults
} from "react-instantsearch-dom";
import algoliasearch from "algoliasearch";
import UserSearchHit from "./UserSearchHit";
import SearchInput from "../misc/SearchInput";
import { Typography } from "@material-ui/core";
import SearchResults from "./SearchResults";
import PickSearchHit from "./PickSearchHit";
import TopicSearchHit from "./TopicSearchHit";

const Search = () => (
  <InstantSearch
    indexName={process.env.algoliaUserIndex}
    stalledSearchDelay={400}
    searchClient={algoliasearch(
      process.env.algoliaAppId,
      process.env.algoliaApiKey
    )}
  >
    <SearchInput />
    <Content>
      <AllResults>
        <div>
          <Index indexName={process.env.algoliaUserIndex}>
            <IndexResults>
              <div>
                <Typography variant="subtitle1">Users: </Typography>
                <Hits hitComponent={UserSearchHit} />
              </div>
            </IndexResults>
          </Index>
          <Index indexName={process.env.algoliaPickIndex}>
            <IndexResults>
              <div>
                <Typography variant="subtitle1">Picks: </Typography>
                <Hits hitComponent={PickSearchHit} />
              </div>
            </IndexResults>
          </Index>
          <Index indexName={process.env.algoliaTopicIndex}>
            <IndexResults>
              <div>
                <Typography variant="subtitle1">Topics: </Typography>
                <Hits hitComponent={TopicSearchHit} />
              </div>
            </IndexResults>
          </Index>
        </div>
      </AllResults>
    </Content>
  </InstantSearch>
);
const IndexResults = connectStateResults(
  ({ searchState, searchResults, children }) =>
    searchResults && searchResults.nbHits !== 0 ? (
      <SearchResults>{children}</SearchResults>
    ) : (
      <div></div>
    )
);
const AllResults = connectStateResults(({ allSearchResults, children }) => {
  const hasResults =
    allSearchResults &&
    Object.values(allSearchResults).some(
      (results: any) => results && results.nbHits && results.nbHits > 0
    );
  return !hasResults ? (
    <div>
      <div>No results</div>
      <Index indexName={process.env.algoliaUserIndex} />
      <Index indexName={process.env.algoliaPickIndex} />
      <Index indexName={process.env.algoliaTopicIndex} />
    </div>
  ) : (
    <div>{children}</div>
  );
});

const Content = connectStateResults(({ searchState, children }) =>
  searchState && searchState.query ? <div>{children}</div> : <></>
);

export default Search;
