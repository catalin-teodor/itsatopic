import { useState, useCallback } from "react";
import { EditorState, convertToRaw } from "draft-js";
import Collection from "../../Collection";
import { CommentModel } from "../../models/comment";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import MUIRichTextEditor from "mui-rte";

interface NewCommentHeader {
  topicId: string;
  category: string;
}

const NewComment: React.FunctionComponent<NewCommentHeader> = ({
  topicId,
  category
}) => {
  const firebase = useFirebase();
  const [currentUser] = useCurrentUser();

  const [editorState, setEditorState] = useState(EditorState.createEmpty());

  const changeEditorState = useCallback(
    (state: EditorState) => {
      setEditorState(state);
    },
    [editorState]
  );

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
        const newState = EditorState.createEmpty();
        changeEditorState(newState);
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
    currentUser
  ]);
  return (
    <div className="container topic-comment">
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
        <button
          className="btn btn-default topic-new-comment-save-button"
          onClick={saveComment}
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default NewComment;
