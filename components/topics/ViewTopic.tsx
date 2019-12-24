import { Container, Typography } from "@material-ui/core";
import { Image } from "cloudinary-react";
import { useDocument } from "react-firebase-hooks/firestore";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { TopicModel } from "../../models/topic";
import TopicComments from "./TopicComments";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import Link from "next/link";
import NewPick from "../picks/NewPick";
import { PickProvider } from "../../services/pick-service";
import Head from "next/head";

interface ViewTopicHeader {
  initialTopic: TopicModel;
}

const ViewTopic: React.FunctionComponent<ViewTopicHeader> = ({
  initialTopic
}) => {
  const firebase = useFirebase();

  const topicQuery = firebase.firestore
    .collection(Collection.Categories)
    .doc(initialTopic.categoryId)
    .collection(Collection.Topics)
    .doc(initialTopic.id);
  const [topicDoc, loadingTopic, errorTopic] = useDocument(topicQuery);
  const [isVendor] = usePermissions(UserRole.Vendor);

  if (errorTopic) {
    return (
      <Container>
        <Typography variant="body1">Error loading topic</Typography>
      </Container>
    );
  }

  const topic = topicDoc ? (topicDoc.data() as TopicModel) : initialTopic;
  const pictureUrl = `https://res.cloudinary.com/itsatopic/image/upload/v1576673980/${topic.pictures[0]}`;

  return (
    <div>
      <Head>
        <title>{topic.name} - It&apos;s a Topic</title>
        <meta
          property="og:url"
          content={`https://itsatopic.com/communities/${topic.categoryId}/topics/${topic.id}`}
        />
        <meta property="og:title" content={topic.name} />
        <meta property="og:description" content={topic.description} />
        {topic.pictures.length > 0 ? (
          <meta property="og:image" content={pictureUrl} />
        ) : (
          <></>
        )}
      </Head>
      <div className="container topic-upper-side">
        <div className="row">
          <div className="topic-image-container col-md-5 col-sm-12">
            <Image
              className="topic-image"
              publicId={topic.pictures[0]}
              height="300"
              width="300"
              crop="fit"
            />
          </div>
          <div className="col-md-7 col-sm-12">
            <h1 className="h2">{topic.name}</h1>

            <h2 className="h3">{topic.categoryId}</h2>

            <div className="topic-description">
              <p>{topic.description}</p>
            </div>

            {topic.associatedPickId ? (
              <Link
                href={`/communities/${topic.categoryId}/picks/${topic.associatedPickId}`}
              >
                <button className="btn btn-primary">Go to pick</button>
              </Link>
            ) : (
              <></>
            )}
            {!topic.associatedPickId && isVendor ? (
              <PickProvider>
                <NewPick
                  category={topic.categoryId}
                  existingDescription={topic.description}
                  existingTitle={topic.name}
                  topicId={topic.id}
                />
              </PickProvider>
            ) : (
              <></>
            )}
          </div>
        </div>
      </div>
      <div className="topic-lower-side">
        <TopicComments topicId={topic.id} category={topic.categoryId} />
      </div>
    </div>
  );
};

export default ViewTopic;
