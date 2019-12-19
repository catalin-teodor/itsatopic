import { CommentModel } from "../../../models/comment";
import { Image } from "cloudinary-react";
import MUIRichTextEditor from "mui-rte";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTopic } from "../../../services/topic-service";
import { faThumbsUp, faEdit } from "@fortawesome/free-solid-svg-icons";
import { useFirebase } from "../../Firebase";
import { useState, useCallback } from "react";
import { EditorState, convertToRaw, convertFromRaw } from "draft-js";
import Collection from "../../../Collection";

interface TopicCommentHeader {
  comment: CommentModel;
}

const TopicComment: React.FunctionComponent<TopicCommentHeader> = ({
  comment
}) => {
  const firebase = useFirebase();

  const [isEditing, setIsEditing] = useState(false);
  const [editorState, setEditorState] = useState(
    EditorState.createWithContent(convertFromRaw(JSON.parse(comment.text)))
  );

  const currentUserUid = firebase.auth.currentUser
    ? firebase.auth.currentUser.uid
    : null;

  let commentCreateDate: Date;
  if (!comment.createDate) {
    commentCreateDate = new Date();
  } else {
    commentCreateDate = comment.createDate.toDate
      ? comment.createDate.toDate()
      : new Date(comment.createDate as any);
  }

  const topicProvider = useTopic();

  const saveComment = useCallback(() => {
    const currentContent = editorState.getCurrentContent();
    const commentData = JSON.stringify(convertToRaw(currentContent));
    const commentText = currentContent.getPlainText("\u0001");

    if (commentText.trim().length === 0) {
      return;
    }

    const commRef = firebase.firestore
      .collection(Collection.Categories)
      .doc(comment.category)
      .collection(Collection.Topics)
      .doc(comment.topicId)
      .collection(Collection.Comments)
      .doc(comment.id);
    const updateDoc = {
      text: commentData,
      rawText: commentText
    };
    commRef
      .set(updateDoc, { merge: true })
      .then(() => {
        setIsEditing(false);
      })
      .catch(e => {
        alert("Error editing comment");
      });
  }, []);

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
              onChange={setEditorState}
              toolbar={isEditing}
              readOnly={!isEditing}
            ></MUIRichTextEditor>
          </div>
          <div className="row">
            <div className="d-flex justify-content-between">
              <button
                className="normalize-button"
                onClick={() => topicProvider.likeComment({ comment })}
              >
                <span>Helpful?</span>
                <FontAwesomeIcon
                  icon={faThumbsUp}
                  className="topic-comment-like-count"
                />
                <span>{Object.keys(comment.likes || {}).length}</span>
              </button>
              <div>
                {isEditing ? (
                  <div>
                    <button
                      className="btn btn-primary edit-comment-save"
                      onClick={saveComment}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-default"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <></>
                )}
                {comment.creatorId === currentUserUid && !isEditing ? (
                  <button
                    className="normalize-button"
                    onClick={() => setIsEditing(true)}
                  >
                    <FontAwesomeIcon icon={faEdit}></FontAwesomeIcon>
                    <span className="comment-edit-button-text">Edit</span>
                  </button>
                ) : (
                  <></>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicComment;
