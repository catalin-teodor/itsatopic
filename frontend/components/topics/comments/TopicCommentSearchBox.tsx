import { connectSearchBox } from "react-instantsearch-dom";

const TopicCommentSearchBox = ({
  currentRefinement,
  isSearchStalled,
  refine
}) => {
  return (
    <div className="input-group">
      <input
        className="form-control"
        placeholder="Search topic"
        aria-label="Search topic"
        value={currentRefinement}
        onChange={event => refine(event.target.value)}
      />
    </div>
  );
};

export default connectSearchBox(TopicCommentSearchBox);
