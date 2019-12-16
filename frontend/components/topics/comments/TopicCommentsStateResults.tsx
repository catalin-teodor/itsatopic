import { connectStateResults } from "react-instantsearch-dom";
import TopicCommentHits from "./TopicCommentHits";
import { ReactElement } from "react";

interface TopicCommentsStateResultsHeader {
  searchState: any;
  searchResults: any;
  nonSearchItems: ReactElement[];
}

const TopicCommentsStateResults: React.FunctionComponent<TopicCommentsStateResultsHeader> = ({
  searchState,
  searchResults,
  nonSearchItems
}) => {
  if (!searchState || !searchState.query) {
    return <div className="row">{nonSearchItems}</div>;
  }
  if (searchResults && searchResults.nbHits !== 0) {
    return <TopicCommentHits></TopicCommentHits>;
  } else {
    return <p className="text-center">No results found for your query.</p>;
  }
};

export default connectStateResults(TopicCommentsStateResults);
