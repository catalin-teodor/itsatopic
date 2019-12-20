import { CommentModel } from "../../../models/comment";
import TopicComment from "./TopicComment";
import { ReactElement, useState, useEffect } from "react";

interface TopicCommentsViewHeader {
  comments: CommentModel[];
}

const TopicCommentsView: React.FunctionComponent<TopicCommentsViewHeader> = ({
  comments
}) => {
  const [renderArray, setRenderArray] = useState<ReactElement[]>([]);
  const queue = [];

  const recursivePerform = (
    comment: CommentModel,
    renderArray: ReactElement[],
    displayStartMargin: number
  ) => {
    if (queue.includes(comment.id)) {
      return;
    }

    if (comment.parentCommentId && !queue.includes(comment.parentCommentId)) {
      return;
    }

    renderArray.push(
      <TopicComment
        key={comment.id}
        comment={comment}
        style={{
          marginLeft: displayStartMargin + "em",
          width: `calc(100% - ${displayStartMargin - 2}em)`
        }}
      />
    );
    queue.push(comment.id);
    if (comment.children) {
      Object.keys(comment.children).forEach(childId => {
        const childCom = comments.filter(com => com.id === childId)[0];
        if (!childCom) {
          return;
        }
        recursivePerform(childCom, renderArray, displayStartMargin + 2);
      });
    }
  };

  useEffect(() => {
    const newRenderArray = [];
    comments.forEach(comment => {
      recursivePerform(comment, newRenderArray, 2);
    });
    setRenderArray(newRenderArray);
  }, [comments]);

  return <>{renderArray}</>;
};

export default TopicCommentsView;
