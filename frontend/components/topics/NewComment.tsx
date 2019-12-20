import { useState, useCallback, CSSProperties } from "react";
import { EditorState, convertToRaw } from "draft-js";
import Collection from "../../Collection";
import { CommentModel } from "../../models/comment";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import MUIRichTextEditor from "mui-rte";

interface NewCommentHeader {
  topicId: string;
  category: string;
  parentCommentId?: string;
  style?: CSSProperties;
  finishedCallback?: () => any;
}

const NewComment: React.FunctionComponent<NewCommentHeader> = ({
  topicId,
  category,
  parentCommentId,
  style,
  finishedCallback
}) => {
  const firebase = useFirebase();
  const [currentUser] = useCurrentUser();

  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [isCollapsed, setIsCollapsed] = useState(!parentCommentId);

  const changeEditorState = useCallback(
    (state: EditorState) => {
      setEditorState(state);
    },
    [editorState]
  );

  const dismiss = useCallback(() => {
    if (!parentCommentId) {
      setIsCollapsed(true);
    }
    if (finishedCallback) {
      finishedCallback();
    }
  }, [finishedCallback, setIsCollapsed]);

  const saveComment = useCallback(() => {
    const currentContent = editorState.getCurrentContent();
    const commentData = JSON.stringify(convertToRaw(currentContent));
    const commentText = currentContent.getPlainText("\u0001");

    if (commentText.trim().length === 0) {
      return;
    }

    const currentUserId = firebase.auth.currentUser.uid;

    const commRef = firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Topics)
      .doc(topicId)
      .collection(Collection.Comments)
      .doc();

    const comment: CommentModel = {
      text: commentData,
      rawText: commentText,
      parentCommentId: parentCommentId || null,
      children: null,
      likeCount: 0,
      createDate: firebase.FieldValue.serverTimestamp() as any,
      id: commRef.id,
      creatorId: currentUserId,
      likes: {},
      creatorPhotoId: currentUser.photoId,
      creatorName: currentUser.username,
      category,
      topicId
    };
    commRef
      .set(comment)
      .then(() => {
        dismiss();
      })
      .catch(e => {
        alert("Error adding comment");
      });
  }, [
    topicId,
    category,
    firebase.auth,
    firebase.FieldValue,
    editorState,
    currentUser,
    dismiss
  ]);
  return isCollapsed ? (
    <div
      className="container topic-comment"
      onClick={() => setIsCollapsed(false)}
    >
      <h5 className="comment-collapsed-text">Write a comment...</h5>
    </div>
  ) : (
    <div className="container topic-comment" style={style}>
      <form noValidate autoComplete="off">
        <MUIRichTextEditor
          label="Enter text here..."
          controls={[
            "title",
            "bold",
            "italic",
            "underline",
            "strikethrough",
            "highlight",
            "undo",
            "redo",
            "link",
            "media",
            "numberList",
            "bulletList",
            "quote",
            "code",
            "clear"
          ]}
          onChange={changeEditorState}
          inlineToolbar={true}
        ></MUIRichTextEditor>
      </form>

      <div className="topic-new-comment-save-container">
        <div className="d-flex topic-new-comment-buttons-container">
          <button
            className="btn btn-primary topic-new-comment-button"
            onClick={saveComment}
          >
            Post
          </button>

          <button
            className="btn btn-default topic-new-comment-button"
            onClick={dismiss}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewComment;
