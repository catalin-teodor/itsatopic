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
  if (searchState && searchState.query) {
    return <TopicCommentHits></TopicCommentHits>;
  } else {
    return <div className="row">{nonSearchItems}</div>;
  }
};

export default connectStateResults(TopicCommentsStateResults);
