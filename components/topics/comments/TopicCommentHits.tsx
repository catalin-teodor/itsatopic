import { CommentModel } from "../../../models/comment";
import TopicComment from "./TopicComment";
import { connectHits } from "react-instantsearch-dom";

const TopicCommentHits = ({ hits }) => {
  const comments = hits as CommentModel[];
  const commentWidgets = comments.map(comment => (
    <TopicComment key={comment.id} comment={comment}></TopicComment>
  ));
  return <div className="row">{commentWidgets}</div>;
};

export default connectHits(TopicCommentHits);
