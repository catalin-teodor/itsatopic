import { CommentModel } from "../../models/comment";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import { useCallback, useState } from "react";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import {
  Dialog,
  DialogTitle,
  DialogContentText,
  DialogActions,
  Button,
  DialogContent
} from "@material-ui/core";

interface DeleteCommentsHeader {
  comment: CommentModel;
}

const DeleteComment: React.FunctionComponent<DeleteCommentsHeader> = ({
  comment
}) => {
  const firebase = useFirebase();

  const [hasEditPermissions] = usePermissions(UserRole.Moderator);
  const [commentToDelete, setCommentToDelete] = useState<CommentModel>(null);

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
          .doc(comment.category)
          .collection(Collection.Topics)
          .doc(comment.topicId)
          .collection(Collection.Comments)
          .doc(commentToDelete.id)
          .delete();
      }

      setCommentToDelete(null);
    },
    [commentToDelete, setCommentToDelete]
  );

  return hasEditPermissions ? (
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
            Are you sure you want to delete the comment by {comment.creatorName}
            ?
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
  );
};

export default DeleteComment;
