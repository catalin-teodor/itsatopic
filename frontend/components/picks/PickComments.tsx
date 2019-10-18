import React, { useState, useCallback } from "react";
import { PickModel } from "../../models/pick";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import MUIRichTextEditor from "mui-rte";
import { EditorState } from "draft-js";
import { CommentModel } from "../../models/comment";

interface PickCommentsHeader {
  pick: PickModel;
}

const PickComments: React.FunctionComponent<PickCommentsHeader> = props => {
  const firebase = useFirebase();

  const [editorState, setEditorState] = useState(EditorState.createEmpty());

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
        creatorId: currentUserId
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
    [props.pick, firebase.auth, firebase.FieldValue, editorState]
  );

  let commentsElement: React.ReactElement;
  if (props.pick.enableComments) {
    if (loadingComments || !commentCollection) {
      commentsElement = <p>Loading comments...</p>;
    } else if (commentError) {
      commentsElement = <p>Error loading comments</p>;
    } else {
      let commentWidgets = commentCollection.docs.map(comment => (
        <div key={comment.id}>
          <p>{comment.data().text}</p>
        </div>
      ));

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
