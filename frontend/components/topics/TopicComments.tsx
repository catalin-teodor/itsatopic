import React, { useState, ReactElement } from "react";
import { Image } from "cloudinary-react";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import MUIRichTextEditor from "mui-rte";
import { CommentModel } from "../../models/comment";
import {
  Typography,
  Paper,
  Grid,
  Container,
  Input,
  Select
} from "@material-ui/core";
import DeleteComment from "./DeleteComment";
import { EditorState, ContentState } from "draft-js";
import { makeStyles } from "@material-ui/styles";

interface TopicCommentsHeader {
  topicId: string;
  category: string;
}

const useStyles = makeStyles(theme => ({
  photo: {
    margin: 8
  }
}));

const TopicComments: React.FunctionComponent<TopicCommentsHeader> = ({
  topicId,
  category
}) => {
  const firebase = useFirebase();
  const classes = useStyles({});

  const [commentsQuery, setCommentsQuery] = useState(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Topics)
      .doc(topicId)
      .collection(Collection.Comments)
      .orderBy("createDate", "desc")
  );

  const [comments, loadingComments, errorComments] = useCollection(
    commentsQuery
  );

  let commentsElement: ReactElement;
  if (loadingComments || !comments) {
    commentsElement = (
      <Typography variant="subtitle1">Loading comments...</Typography>
    );
  } else if (errorComments) {
    commentsElement = (
      <Typography variant="subtitle1">Error loading comments</Typography>
    );
  } else {
    let commentWidgets = comments.docs.map(commentDoc => {
      const comment = commentDoc.data() as CommentModel;
      return (
        <Grid item key={comment.id}>
          <Paper>
            <div className={classes.photo}>
              {comment.creatorPhotoId ? (
                <Image
                  publicId={comment.creatorPhotoId}
                  height="24"
                  width="24"
                ></Image>
              ) : (
                <div></div>
              )}
              <Typography style={{ marginLeft: 10 + "px" }}>
                {comment.creatorName}
              </Typography>
            </div>

            <MUIRichTextEditor
              value={comment.text}
              inlineToolbar={false}
              readOnly
            ></MUIRichTextEditor>

            <DeleteComment comment={comment} />
          </Paper>
        </Grid>
      );
    });
    commentsElement = (
      <Container>
        <Grid container>
          <Grid item>
            <Typography variant="subtitle1">
              See what our community has to say
            </Typography>
          </Grid>
          <Grid item xs={2}>
            <Input placeholder="Search topic"></Input>
          </Grid>
          <Grid item xs={2}>
            <Select value="Sort by newest"></Select>
          </Grid>
          {commentWidgets}
        </Grid>
      </Container>
    );
  }

  return commentsElement;
};

export default TopicComments;
