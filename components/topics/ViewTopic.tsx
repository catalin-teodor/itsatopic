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
import { useState, useMemo, useCallback, useRef } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";

interface ViewTopicHeader {
  initialTopic: TopicModel;
}

const ViewTopic: React.FunctionComponent<ViewTopicHeader> = ({
  initialTopic
}) => {
  const firebase = useFirebase();
  const [currentUser] = useCurrentUser();

  const topicQuery = firebase.firestore
    .collection(Collection.Categories)
    .doc(initialTopic.categoryId)
    .collection(Collection.Topics)
    .doc(initialTopic.id);
  const [topicDoc, loadingTopic, errorTopic] = useDocument(topicQuery);
  const [isVendor] = usePermissions(UserRole.Vendor);

  const [isEditing, setIsEditing] = useState(false);
  const [topicEditingName, setTopicEditingName] = useState(
    initialTopic?.name || ""
  );
  const [topicEditingDescription, setTopicEditingDescription] = useState(
    initialTopic?.description || ""
  );
  const [topicEditingPhotoId, setTopicEditingPhotoId] = useState(null);
  const uploadedDivRef = useRef(null);

  const updateTopicPicture = useCallback(() => {
    const cloudName = process.env.cloudinaryCloudName;
    (window as any).cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "topic_pictures",
        multiple: false,
        cropping: true,
        croppingAspectRatio: 1,
        showSkipCropButton: false,
        clientAllowedFormats: ["png", "jpg"],
        maxImageWidth: 1024,
        sources: ["local", "url", "image_search", "facebook"],
        googleApiKey: process.env.googleImageSearchApiKey,
        maxImageHeight: 1024,
        thumbnails: ".uploaded",
        theme: "minimal",
        thumbnailTransformation: {
          width: 300,
          height: 300,
          crop: "fit"
        }
      },
      (error, result) => {
        // Magic strings + JS = love
        if (result.event === "queues-start") {
          while (uploadedDivRef.current.firstChild) {
            uploadedDivRef.current.removeChild(
              uploadedDivRef.current.firstChild
            );
          }
        }
        if (result.event === "success") {
          setTopicEditingPhotoId(result.info.public_id);
        }
      }
    );
  }, []);

  const saveTopic = useCallback(async () => {
    const updateDoc = {} as any;
    if (topicEditingName !== "") {
      updateDoc.name = topicEditingName;
    }
    if (topicEditingDescription !== "") {
      updateDoc.description = topicEditingDescription;
    }
    if (topicEditingPhotoId) {
      updateDoc.pictures = [topicEditingPhotoId];
    }
    try {
      await topicQuery.update(updateDoc);
    } catch (e) {
      alert(
        "There was an error in updating the topic. Please try again later."
      );
    } finally {
      setIsEditing(false);
    }
  }, [topicEditingDescription, topicEditingName, topicEditingPhotoId]);

  if (errorTopic) {
    return (
      <Container>
        <Typography variant="body1">Error loading topic</Typography>
      </Container>
    );
  }

  const topic = topicDoc ? (topicDoc.data() as TopicModel) : initialTopic;
  const pictureUrl = `https://res.cloudinary.com/itsatopic/image/upload/v1576673980/${topic.pictures[0]}`;
  const capitalizedCommunity = useMemo(
    () => topic.categoryId.charAt(0).toUpperCase() + topic.categoryId.slice(1),
    [topic.categoryId]
  );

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
            {isEditing && topicEditingPhotoId ? (
              <div
                ref={uploadedDivRef}
                className="uploaded"
                style={{ height: 300, width: 300 }}
              ></div>
            ) : (
              <Image
                className="topic-image"
                publicId={topic.pictures[0]}
                height="300"
                width="300"
                crop="fit"
              />
            )}
          </div>
          <div className="col-md-7 col-sm-12">
            {isEditing ? (
              <div className="input-group">
                <input
                  className="form-control"
                  placeholder="Topic name"
                  value={topicEditingName}
                  onChange={event => setTopicEditingName(event.target.value)}
                ></input>
              </div>
            ) : (
              <h1 className="h2">{topic.name}</h1>
            )}

            <h2 className="h3">{capitalizedCommunity}</h2>

            <div className="topic-description">
              {isEditing ? (
                <div className="input-group">
                  <textarea
                    className="form-control"
                    placeholder="Topic description"
                    rows={5}
                    cols={50}
                    value={topicEditingDescription}
                    onChange={event =>
                      setTopicEditingDescription(event.target.value)
                    }
                  ></textarea>
                </div>
              ) : (
                <p>{topic.description}</p>
              )}
            </div>
            {isEditing ? (
              <>
                <button
                  className="btn btn-primary"
                  style={{ marginRight: 5 }}
                  onClick={() => updateTopicPicture()}
                >
                  Change picture
                </button>
                <button
                  className="btn btn-primary"
                  style={{ marginRight: 5 }}
                  onClick={() => saveTopic()}
                >
                  Save
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                {topic.creatorId === currentUser?.id ? (
                  <button
                    className="btn btn-primary"
                    style={{ marginRight: 5 }}
                    onClick={() => setIsEditing(true)}
                  >
                    Edit pick
                  </button>
                ) : (
                  <></>
                )}

                {topic.associatedPickId ? (
                  <Link
                    href={`/communities/${topic.categoryId}/picks/${topic.associatedPickId}`}
                  >
                    <button className="btn btn-primary">Go to pick</button>
                  </Link>
                ) : (
                  <></>
                )}
              </>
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
