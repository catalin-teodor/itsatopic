import React, { useState, useCallback } from "react";
import { Image } from "cloudinary-react";
import { PickModel } from "../../models/pick";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import MUIRichTextEditor from "mui-rte";
import { EditorState } from "draft-js";
import { CommentModel } from "../../models/comment";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from "@material-ui/core";

interface PickCommentsHeader {
  pick: PickModel;
}

const PickComments: React.FunctionComponent<PickCommentsHeader> = props => {
  const firebase = useFirebase();

  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [commentToDelete, setCommentToDelete] = useState<CommentModel>(null);

  const [currentUser] = useCurrentUser();
  const [hasEditPermissions] = usePermissions(UserRole.Moderator);

  const [commentCollection, loadingComments, commentError] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(props.pick.category)
      .collection(Collection.Picks)
      .doc(props.pick.id)
      .collection(Collection.Comments)
      .orderBy("createDate", "desc")
  );

  const changeEditorState = useCallback(
    (state: EditorState) => {
      setEditorState(state);
    },
    [editorState]
  );

  const saveComment = useCallback(
    (commentData: string) => {
      const currentUserId = firebase.auth.currentUser.uid;

      const commRef = firebase.firestore
        .collection(Collection.Categories)
        .doc(props.pick.category)
        .collection(Collection.Picks)
        .doc(props.pick.id)
        .collection(Collection.Comments)
        .doc();
      const comment: CommentModel = {
        text: commentData,
        createDate: firebase.FieldValue.serverTimestamp() as any,
        id: commRef.id,
        creatorId: currentUserId,
        creatorPhotoId: currentUser.photoId,
        creatorName: currentUser.username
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
    [props.pick, firebase.auth, firebase.FieldValue, editorState, currentUser]
  );

  const deleteComment = useCallback(
    (comment: CommentModel) => {
      setCommentToDelete(comment);
    },
    [commentToDelete, setCommentToDelete]
  );
  const closeDeleteCommentDialog = useCallback(
    (shouldDelete: boolean) => {
      if (shouldDelete) {
        firebase.firestore
          .collection(Collection.Categories)
          .doc(props.pick.category)
          .collection(Collection.Picks)
          .doc(props.pick.id)
          .collection(Collection.Comments)
          .doc(commentToDelete.id)
          .delete();
      }

      setCommentToDelete(null);
    },
    [commentToDelete, setCommentToDelete]
  );

  let commentsElement: React.ReactElement;
  if (props.pick.enableComments) {
    if (loadingComments || !commentCollection) {
      commentsElement = <p>Loading comments...</p>;
    } else if (commentError) {
      commentsElement = <p>Error loading comments</p>;
    } else {
      let commentWidgets = commentCollection.docs.map(commentDoc => {
        const comment = commentDoc.data() as CommentModel;
        return (
          <div key={comment.id}>
            <div>
              {comment.creatorPhotoId ? (
                <Image
                  publicId={comment.creatorPhotoId}
                  height="24"
                  width="24"
                ></Image>
              ) : (
                <div></div>
              )}
              <span>{comment.creatorName}</span>
            </div>

            <MUIRichTextEditor
              value={comment.text}
              readOnly
            ></MUIRichTextEditor>

            {hasEditPermissions ? (
              <div>
                <button onClick={() => deleteComment(comment)}>Delete</button>
                <Dialog
                  open={commentToDelete != null}
                  onClose={closeDeleteCommentDialog}
                  aria-labelledby="delete-comment-dialog-title"
                  aria-describedby="delete-comment-dialog-description"
                >
                  <DialogTitle id="delete-comment-dialog-title">
                    Delete comment
                  </DialogTitle>
                  <DialogContent>
                    <DialogContentText id="delete-comment-dialog-description">
                      Are you sure you want to delete the comment by{" "}
                      {comment.creatorName}?
                    </DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      onClick={() => closeDeleteCommentDialog(false)}
                      color="primary"
                    >
                      No
                    </Button>
                    <Button
                      onClick={() => closeDeleteCommentDialog(true)}
                      color="primary"
                      autoFocus
                    >
                      Yes
                    </Button>
                  </DialogActions>
                </Dialog>
              </div>
            ) : (
              <div></div>
            )}
          </div>
        );
      });

      commentsElement = (
        <div>
          {[
            currentUser ? (
              <MUIRichTextEditor
                key="commentEditor"
                label="Write a comment"
                onChange={changeEditorState}
                onSave={saveComment}
                inlineToolbar={true}
              ></MUIRichTextEditor>
            ) : (
              <p>The current user could not be retrieved.</p>
            ),
            ...commentWidgets
          ]}
        </div>
      );
    }
  } else {
    commentsElement = <p>Comments are disabled for this pick.</p>;
  }
  return <div>{commentsElement}</div>;
};

export default PickComments;
