import React, { useEffect, useState } from "react";
import { Image } from "cloudinary-react";
import { PickModel } from "../../models/pick";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { UserModel } from "../../models/user";
import { TopicModel } from "../../models/topic";

interface PickListitemHeader {
  pick: PickModel;
  category?: string;
}

const PickListitem: React.FunctionComponent<PickListitemHeader> = ({
  pick
}) => {
  const firebase = useFirebase();
  const [profilePics, setProfilePics] = useState<string[]>([]);
  const [topicCommentCount, setTopicCommentCount] = useState(0);

  useEffect(() => {
    // Get profile pictures for joined people
    let joined = Object.keys(pick.joined || {});
    if (joined.length > 4) {
      joined = joined.slice(0, 3);
    }
    const userGetPromises = joined.map(userId =>
      firebase.firestore
        .collection(Collection.Users)
        .doc(userId)
        .get()
    );
    Promise.all(userGetPromises).then(userDocs => {
      const users = userDocs.map(userDoc => userDoc.data() as UserModel);
      const profilePics = users
        .map(user => user.photoId)
        .filter(id => id && id !== "");
      setProfilePics(profilePics);
    });
  }, [pick.joined]);

  useEffect(() => {
    // Get comment count for topic
    if (!pick.relatedTopicId || !pick.category) {
      return;
    }
    firebase.firestore
      .collection(Collection.Categories)
      .doc(pick.category)
      .collection(Collection.Topics)
      .doc(pick.relatedTopicId)
      .get()
      .then(topicDoc => {
        const topic = topicDoc.data() as TopicModel;
        if (topic.commentCount) {
          setTopicCommentCount(topic.commentCount);
        }
      });
  }, [pick.relatedTopicId]);

  const communityCapitalized =
    pick.category.charAt(0).toUpperCase() + pick.category.slice(1);

  const profilePicElements = profilePics.map(photoId => {
    return (
      <div className="card-footer-avatar" key={photoId}>
        <div>
          <Image
            publicId={photoId}
            height="30"
            width="30"
            radius="max"
            crop="fill"
          />
        </div>
      </div>
    );
  });

  return (
    <Link href={`/communities/${pick.category}/picks/${pick.id}`}>
      <div className="col-md-4 col-sm-6">
        <div className="card topic-card">
          <div className="card-header"></div>
          <div className="card-img">
            <Image
              className="media-photo media-cover"
              publicId={pick.pictures[0]}
              height="600"
              width="600"
              crop="fit"
            />
          </div>
          <div className="card-body">
            <h3 className="topic-details-name">
              <a href="#">{pick.name}</a>
            </h3>
            <div className="topic-details-brand">
              in{" "}
              <Link href={`/communities/${pick.category}`}>
                <a>{communityCapitalized}</a>
              </Link>
            </div>
          </div>
          <div className="card-footer">
            <div className="footer-left-side">
              <div className="feed-card-footer">{profilePicElements}</div>
            </div>
            <div className="user-actions">
              <Link
                href={`/communities/${pick.category}/topics/${pick.relatedTopicId}`}
              >
                <a className="comment-action-link">
                  <FontAwesomeIcon
                    icon={faComment}
                    className="comment-action-icon"
                  />
                  <span className="comment-action-number">
                    {topicCommentCount}
                  </span>
                </a>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PickListitem;
