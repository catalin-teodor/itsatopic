import React from "react";
import {
  InstantSearch,
  SearchBox,
  Hits,
  Index,
  connectStateResults
} from "react-instantsearch-dom";
import algoliasearch from "algoliasearch";
import SearchHit from "./SearchHit";
import SearchInput from "./misc/SearchInput";
import { Paper, Typography } from "@material-ui/core";
import SearchResults from "./SearchResults";

// const Search = () => {
//   return (
//     <InstantSearch indexName="dev_users" searchClient={}>
//       <div className="right-panel">
//         <SearchBox />
//         <Hits hitComponent={SearchHit} />
//       </div>
//     </InstantSearch>
//   );
// };

// export default Search;

const Search = () => (
  <InstantSearch
    indexName="dev_users"
    searchClient={algoliasearch(
      process.env.algoliaAppId,
      process.env.algoliaApiKey
    )}
  >
    <SearchInput />
    <Content>
      <AllResults>
        <div>
          <Index indexName="dev_users">
            <IndexResults>
              <div>
                <Typography variant="subtitle1">Users: </Typography>
                <Hits hitComponent={SearchHit} />
              </div>
            </IndexResults>
          </Index>
          <Index indexName="dev_picks">
            <IndexResults>
              <div>
                <Typography variant="subtitle1">>Picks: </Typography>
                <Hits />
              </div>
            </IndexResults>
          </Index>
          <Index indexName="dev_topics">
            <IndexResults>
              <div>
                <Typography variant="subtitle1">>Topics: </Typography>
                <Hits />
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
      results => results && results.nbHits && results.nbHits > 0
    );
  return !hasResults ? (
    <div>
      <div>No results</div>
      <Index indexName="dev_users" />
      <Index indexName="dev_picks" />
      <Index indexName="dev_topics" />
    </div>
  ) : (
    <div>{children}</div>
  );
});

const Content = connectStateResults(({ searchState, children }) =>
  searchState && searchState.query ? <div>{children}</div> : <></>
);

export default Search;
