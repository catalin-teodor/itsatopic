import { makeStyles, Container, Typography, Grid } from "@material-ui/core";
import { Image } from "cloudinary-react";
import { useDocument, useCollection } from "react-firebase-hooks/firestore";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { TopicModel } from "../../models/topic";
import NewComment from "./NewComment";
import TopicComments from "./TopicComments";

const useStyle = makeStyles({
  upperSide: {
    backgroundColor: "white",
    display: "flex",
    padding: 15
  },

  writingPadding: {
    paddingTop: 5,
    paddingBottom: 5
  },

  buttonMargin: {
    marginTop: 10,
    marginBottom: 10
  },
  imageContainer: {
    marginTop: 20,
    marginBottom: 5,
    display: "flex"
  },
  image: {
    marginLeft: "auto",
    marginRight: "auto"
  },
  name: {
    textAlign: "center",
    marginLeft: "auto",
    marginRight: "auto"
  },
  upperGridNumber: {
    textAlign: "center"
  },
  upperGridDescription: {
    textAlign: "center"
  },
  upperGridContainer: {
    marginTop: 2,
    marginBottom: 5
  },
  // Finished upper side
  lowerSide: {},
  lowerFilterGridContainer: {
    margin: 2
  },
  lowerSideTitle: {
    margin: 10,
    textAlign: "center"
  }
});

interface ViewTopicHeader {
  id: string;
  category: string;
}

const ViewTopic: React.FunctionComponent<ViewTopicHeader> = ({
  id,
  category
}) => {
  const firebase = useFirebase();

  const topicQuery = firebase.firestore
    .collection(Collection.Categories)
    .doc(category)
    .collection(Collection.Topics)
    .doc(id);
  const [topicDoc, loadingTopic, errorTopic] = useDocument(topicQuery);

  const classes = useStyle({});

  if (loadingTopic) {
    return (
      <Container>
        <Typography variant="body1">Loading topic</Typography>
      </Container>
    );
  }

  if (errorTopic) {
    return (
      <Container>
        <Typography variant="body1">Error loading topic</Typography>
      </Container>
    );
  }

  const topic = topicDoc.data() as TopicModel;

  return (
    <div>
      <div className={classes.upperSide}>
        <Container>
          <Grid container justify="space-around" alignItems="stretch">
            <Grid item>
              <Image publicId={topic.pictures[0]} height="300" width="300" />
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle1">{topic.name}</Typography>

              <div className={classes.writingPadding}>
                <Typography variant="body1">{topic.categoryId}</Typography>
              </div>

              <div className={classes.writingPadding}>
                <Typography variant="body2">{topic.description}</Typography>
              </div>

              <NewComment topicId={id} category={category} />

              {/* TODO: Readd once we clarify the like concept */}
              {/* <Typography variant="subtitle1">17 people like this</Typography> */}
            </Grid>
          </Grid>
        </Container>
      </div>
      <div className={classes.lowerSide}>
        <TopicComments topicId={id} category={category} />
      </div>
    </div>
  );
};

export default ViewTopic;
