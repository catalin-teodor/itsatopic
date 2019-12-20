import { connectStateResults } from "react-instantsearch-dom";
import TopicCommentHits from "./TopicCommentHits";
import NewComment from "../NewComment";
import { CommentModel } from "../../../models/comment";
import TopicCommentsView from "./TopicCommentsView";

interface TopicCommentsStateResultsHeader {
  searchState: any;
  searchResults: any;
  nonSearchItems: CommentModel[];
  topicId: string;
  category: string;
}

const TopicCommentsStateResults: React.FunctionComponent<TopicCommentsStateResultsHeader> = ({
  searchState,
  searchResults,
  nonSearchItems,
  category,
  topicId
}) => {
  if (!searchState || !searchState.query) {
    return (
      <div className="row">
        <NewComment topicId={topicId} category={category} />
        <TopicCommentsView comments={nonSearchItems} />
      </div>
    );
  }
  if (searchResults && searchResults.nbHits !== 0) {
    return <TopicCommentHits></TopicCommentHits>;
  } else {
    return <p className="text-center">No results found for your query.</p>;
  }
};

export default connectStateResults(TopicCommentsStateResults);
