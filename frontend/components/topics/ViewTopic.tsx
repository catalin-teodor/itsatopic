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
    padding: 45
  },

  writingPadding: {
    paddingTop: 2
    // paddingBottom: 5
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
      <div className="container topic-upper-side">
        <div className="row">
          <div className="topic-image-container col-md-5 col-sm-12">
            <Image
              className="topic-image"
              publicId={topic.pictures[0]}
              height="300"
              width="300"
            />
          </div>
          <div className="col-md-7 col-sm-12">
            <h1 className="h2">{topic.name}</h1>

            <h2 className="h3">{topic.categoryId}</h2>

            <div className="topic-description">
              <p>{topic.description}</p>
            </div>

            <NewComment topicId={id} category={category} />
          </div>

          {/* <Grid container justify="space-around" alignItems="stretch">
            <Grid item>
              <Image publicId={topic.pictures[0]} height="300" width="300" />
            </Grid>
            <Grid item xs={6}>
               */}

          {/* TODO: Readd once we clarify the like concept */}
          {/* <Typography variant="subtitle1">17 people like this</Typography> */}
          {/* </sid> */}
        </div>
      </div>
      <div className="topic-lower-side">
        <TopicComments topicId={id} category={category} />
      </div>
    </div>
  );
};

export default ViewTopic;
