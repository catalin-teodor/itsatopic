import { Container, Typography } from "@material-ui/core";
import { Image } from "cloudinary-react";
import { useDocument } from "react-firebase-hooks/firestore";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { ReactElement, useEffect, useState, useCallback } from "react";
import PickListitem from "../picks/PickListitem";
import { PickModel } from "../../models/pick";
import JoinPick from "./JoinPick";
import moment from "moment";
import { usePick } from "../../services/pick-service";
import { UserModel } from "../../models/user";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faCompass } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import Head from "next/head";
import TwitterIcon from "@material-ui/icons/Twitter";
import PinterestIcon from "@material-ui/icons/Pinterest";
import FacebookIcon from "@material-ui/icons/Facebook";
import usePinterest from "../../hooks/usePinterest";
import useFacebook from "../../hooks/useFacebook";

interface ViewPickHeader {
  id: string;
  category: string;
}

const ViewPick: React.FunctionComponent<ViewPickHeader> = ({
  id,
  category
}) => {
  const firebase = useFirebase();
  const pickService = usePick();
  const [currentUser] = useCurrentUser();
  usePinterest();
  useFacebook();

  const [pickDoc, loadingPick, errorPick] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Picks)
      .doc(id)
  );

  const [relatedPicks, setRelatedPicks] = useState<PickModel[]>();
  const [errorLoadingRelatedPicks, setErrorLoadingRelatedPicks] = useState(
    false
  );

  const [joinedUsers, setJoinedUsers] = useState<UserModel[]>();

  useEffect(() => {
    // Load related picks
    if (!pickDoc) {
      return;
    }

    const relatedPickIds = (pickDoc.data() as PickModel).relatedPicks || {};
    const pickPromises = Object.entries(relatedPickIds).map(pickEntry =>
      firebase.firestore
        .collection(Collection.Categories)
        .doc(pickEntry[1])
        .collection(Collection.Picks)
        .doc(pickEntry[0])
        .get()
    );
    Promise.all(pickPromises)
      .then(relatedPickDocs => {
        const picks = relatedPickDocs.map(doc => doc.data() as PickModel);
        setRelatedPicks(picks);
        setErrorLoadingRelatedPicks(false);
      })
      .catch(e => {
        setErrorLoadingRelatedPicks(true);
      });
  }, [pickDoc]);

  useEffect(() => {
    // Load joined users
    if (!pickDoc) {
      return;
    }

    const userIds = (pickDoc.data() as PickModel).joined || {};
    const userPromises = Object.keys(userIds).map(userId =>
      firebase.firestore
        .collection(Collection.Users)
        .doc(userId)
        .get()
    );
    Promise.all(userPromises).then(joinedUserDocs => {
      const users = joinedUserDocs.map(doc => doc.data() as UserModel);
      setJoinedUsers(users);
    });
  }, [pickDoc]);

  const likePick = useCallback(() => {
    pickService.likePick(pickDoc.data() as PickModel);
  }, [pickService, pickDoc]);

  const shareToTwitter = useCallback(() => {
    const uri = `https://itsatopic.com/categories/${
      pickDoc.data().category
    }/picks/${pickDoc.data().id}`;
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURI(uri)}`,
      "_blank"
    );
  }, [pickDoc]);

  const shareToPinterest = useCallback((pictureUrl: string) => {
    const pinUtils = (window as any).PinUtils;
    if (!pinUtils) {
      return;
    }

    pinUtils.pinOne({
      media: pictureUrl
    });
  }, []);

  const shareToFacebook = useCallback(() => {
    const fb = (window as any).FB;
    if (!fb) {
      return;
    }

    fb.ui({
      method: "share",
      hashtag: "#itsatopic"
    });
  }, []);

  if (loadingPick) {
    return (
      <Container>
        <Typography variant="body1">Loading pick</Typography>
      </Container>
    );
  }

  if (errorPick) {
    return (
      <Container>
        <Typography variant="body1">Error loading pick</Typography>
      </Container>
    );
  }

  const pick = pickService.getPick(pickDoc);

  let joinPicElements = (joinedUsers || []).slice(0, 3).map(user => {
    return (
      <div className="card-footer-avatar" key={user.photoId}>
        <Image
          publicId={user.photoId}
          height="30"
          width="30"
          radius="max"
          crop="fill"
          className="card-avatar"
        />
      </div>
    );
  });

  let lowerSideComponent: ReactElement;
  let relatedTitle = (
    <h3 className="pick-lower-side-title text-center">RELATED</h3>
  );
  if (loadingPick || errorPick) {
    lowerSideComponent = <></>;
  } else if (!relatedPicks) {
    lowerSideComponent = (
      <div className="pick-lower-side">
        {relatedTitle}
        <Typography variant="body1">Loading related picks</Typography>
      </div>
    );
  } else if (errorLoadingRelatedPicks) {
    lowerSideComponent = (
      <div className="pick-lower-side">
        {relatedTitle}
        <Typography variant="body1">Error loading related picks</Typography>
      </div>
    );
  }
  if (!relatedPicks || relatedPicks.length === 0) {
    lowerSideComponent = <></>;
  } else {
    const pickArray = relatedPicks.map(doc => (
      <div className="related-pick" key={doc.id}>
        <PickListitem pick={doc}></PickListitem>
      </div>
    ));
    lowerSideComponent = (
      <div className="pick-lower-side">
        {relatedTitle}
        <div className="container">
          <div className="row">{pickArray}</div>
        </div>
      </div>
    );
  }

  let numberOfInterestedPeople =
    (Object.keys(pick.joined || {}).length /
      (pick.minimumInterested + (pick.buffer ? pick.buffer : 0) || 0)) *
    100;
  if (numberOfInterestedPeople > 100) {
    numberOfInterestedPeople = 100;
  }

  const remainingDaysForPick = moment(pick.endDate).diff(new Date(), "days");
  const pictureUrl = `https://res.cloudinary.com/itsatopic/image/upload/v1576663933/${pick.pictures[0]}`;

  return (
    <div>
      <Head>
        <title>{pick.name} - It&apos;s a topic</title>
        <meta
          property="og:url"
          content={`https://itsatopic.com/communities/${pick.category}/picks/${pick.id}`}
        />
        <meta property="og:title" content={pick.name} />
        <meta property="og:description" content={pick.description} />
        {pick.pictures.length > 0 ? (
          <meta property="og:image" content={pictureUrl} />
        ) : (
          <></>
        )}
      </Head>
      <div className="pick-upper-side">
        <div className="container">
          <div className="row">
            <h1 className="h2 text-center pick-name">{pick.name}</h1>
          </div>
          <div className="row">
            <div className="topic-image-container col-md-6 col-sm-12">
              <Image
                className="topic-image"
                publicId={pick.pictures[0]}
                height="300"
                width="300"
                crop="fill"
              />
            </div>
            <div className="col-md-6 col-sm-12">
              <div className="progress pick-progress">
                <div
                  style={{ width: `${numberOfInterestedPeople}%` }}
                  className="progress-bar"
                  role="progressbar"
                  aria-valuenow={Object.keys(pick.joined || {}).length}
                  aria-valuemin={0}
                  aria-valuemax={
                    pick.minimumInterested + (pick.buffer ? pick.buffer : 0)
                  }
                ></div>
              </div>
              <p>
                <strong>
                  {Object.keys(pick.joined || {}).length}/
                  {pick.minimumInterested + (pick.buffer ? pick.buffer : 0)}
                </strong>{" "}
                people interested in this product
              </p>

              <div className="writing-padding">
                <h3>
                  {pick.currency}
                  {pick.price}
                </h3>
                <p>recommended price</p>
              </div>

              {remainingDaysForPick > 0 ? (
                <div>
                  <div className="writing-padding">
                    <h4>{remainingDaysForPick}</h4>
                    <p>days to go</p>
                  </div>
                  <JoinPick category={pick.category} id={pick.id} />
                </div>
              ) : (
                <></>
              )}

              <div className="pick-joined-photos">
                {joinPicElements}{" "}
                {Object.keys(pick.joined).length > 4 ? (
                  <span className="pick-joined-additional-number">
                    +{Object.keys(pick.joined).length - 4}
                  </span>
                ) : (
                  <></>
                )}
              </div>
            </div>
          </div>
          <div className="row pick-secondary-buttons-row">
            <div className="col-md-6 col-sm-6">
              <button
                onClick={likePick}
                className="normalize-button vertically-center-aligned no-transform"
                style={{
                  color: currentUser && pick.likes[currentUser.id] ? "red" : ""
                }}
              >
                <FontAwesomeIcon
                  className="pick-sceondary-button-icon"
                  size="2x"
                  icon={faHeart}
                />
                <span>LIKE</span>
              </button>
            </div>
            <div className="col-md-6 col-sm-6">
              <button
                aria-label="Share on Facebook"
                className="normalize-button"
                onClick={shareToFacebook}
              >
                <FacebookIcon className="pick-sceondary-button-icon" />
              </button>
              <button
                aria-label="Share on Twitter"
                className="normalize-button"
                onClick={shareToTwitter}
              >
                <TwitterIcon className="pick-sceondary-button-icon" />
              </button>
              <button
                aria-label="Pin on Pinterest"
                className="normalize-button border-right"
                onClick={() => shareToPinterest(pictureUrl)}
              >
                <PinterestIcon className="pick-sceondary-button-icon" />
              </button>
              {pick.relatedTopicId ? (
                <Link
                  href={`/communities/${pick.category}/topics/${pick.relatedTopicId}`}
                >
                  <button
                    aria-labelledBy="goToTopicButton"
                    className="normalize-button vertically-center-aligned"
                  >
                    <FontAwesomeIcon
                      className="pick-sceondary-button-icon"
                      size="2x"
                      icon={faCompass}
                    />
                    <span id="goToTopicButton">Go to topic</span>
                  </button>
                </Link>
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
      </div>

      {lowerSideComponent}
    </div>
  );
};

export default ViewPick;
