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
    <SearchBox />
    <Content>
      <AllResults>
        <div>
          <Index indexName="dev_users">
            <IndexResults>
              <div>
                <div>Users: </div>
                <Hits hitComponent={SearchHit} />
              </div>
            </IndexResults>
          </Index>
          <Index indexName="dev_picks">
            <IndexResults>
              <div>
                <div>Picks: </div>
                <Hits />
              </div>
            </IndexResults>
          </Index>
          <Index indexName="dev_topics">
            <IndexResults>
              <div>
                <div>Topics: </div>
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
      <div>{children}</div>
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
  searchState && searchState.query ? <div>{children}</div> : <div>No query</div>
);

export default Search;
