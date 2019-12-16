import { useState, useCallback } from "react";
import { EditorState } from "draft-js";
import Collection from "../../Collection";
import { CommentModel } from "../../models/comment";
import { useFirebase } from "../Firebase";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@material-ui/core";
import MUIRichTextEditor from "mui-rte";
import Button from "../controls/Button";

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

  const [showNewComment, setShowNewComment] = useState(false);
  const [inputHasError, setInputHasError] = useState(false);

  const [editorState, setEditorState] = useState(EditorState.createEmpty());

  const changeEditorState = useCallback(
    (state: EditorState) => {
      setEditorState(state);
    },
    [editorState]
  );

  const saveComment = useCallback(
    (commentData: string, commentText: string) => {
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
    },
    [
      topicId,
      category,
      firebase.auth,
      firebase.FieldValue,
      editorState,
      currentUser
    ]
  );
  return (
    <div>
      <Button onClick={() => setShowNewComment(true)}>
        Contribute to the topic
      </Button>
      <Dialog
        open={showNewComment}
        onClose={() => setShowNewComment(false)}
        aria-labelledby="new-comment-dialog-title"
      >
        <DialogTitle id="new-comment-dialog-title">New comment</DialogTitle>
        <DialogContent>
          <form noValidate autoComplete="off">
            <MUIRichTextEditor
              label={
                inputHasError
                  ? "Comment must not be empty!"
                  : "Enter text here..."
              }
              error={inputHasError}
              onChange={changeEditorState}
              inlineToolbar={true}
              onSave={data => saveComment(data, "")}
            ></MUIRichTextEditor>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowNewComment(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default NewComment;
