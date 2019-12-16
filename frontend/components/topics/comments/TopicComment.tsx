import { CommentModel } from "../../../models/comment";
import { Image } from "cloudinary-react";
import MUIRichTextEditor from "mui-rte";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTopic } from "../../../services/topic-service";
import { faThumbsUp } from "@fortawesome/free-solid-svg-icons";

interface TopicCommentHeader {
  comment: CommentModel;
}

const TopicComment: React.FunctionComponent<TopicCommentHeader> = ({
  comment
}) => {
  const commentCreateDate: Date = comment.createDate.toDate
    ? comment.createDate.toDate()
    : new Date(comment.createDate as any);

  const topicProvider = useTopic();

  return (
    <div className="container topic-comment">
      <div className="row">
        <div className="col-md-1">
          <Image
            radius="max"
            publicId={comment.creatorPhotoId}
            height={35}
            width={35}
          ></Image>
        </div>
        <div className="col-md-11">
          <div className="row d-flex justify-content-between">
            <div className="col-md-6">
              <span>{comment.creatorName}</span>
            </div>
            <div className="col-md-6 d-flex row-reverse">
              <span>{commentCreateDate.toDateString()}</span>
            </div>
          </div>
          <div className="row">
            <MUIRichTextEditor
              value={comment.text}
              toolbar={false}
              readOnly
            ></MUIRichTextEditor>
          </div>
          <div className="row">
            <button
              className="topic-comment-like-button"
              onClick={() => topicProvider.likeComment({ comment })}
            >
              <FontAwesomeIcon
                icon={faThumbsUp}
                className="topic-comment-like-count"
              />
              <span>{Object.keys(comment.likes || {}).length}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicComment;
