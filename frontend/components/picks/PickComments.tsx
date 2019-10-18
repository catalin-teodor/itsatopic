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

interface PickCommentsHeader {
  pick: PickModel;
}

const PickComments: React.FunctionComponent<PickCommentsHeader> = props => {
  const firebase = useFirebase();

  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [currentUser, loadingCurrentUser, errorCurrentUser] = useCurrentUser();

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
                  height="128"
                  width="128"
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
          </div>
        );
      });

      commentsElement = (
        <div>
          {[
            <MUIRichTextEditor
              key="commentEditor"
              label="Write a comment"
              onChange={changeEditorState}
              onSave={saveComment}
              inlineToolbar={true}
            ></MUIRichTextEditor>,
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
