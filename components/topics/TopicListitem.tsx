import React, { useState, useEffect } from "react";
import { Image } from "cloudinary-react";
import Link from "next/link";
import { TopicModel } from "../../models/topic";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { UserModel } from "../../models/user";

interface TopicListitemHeader {
  topic: TopicModel;
  category?: string;
}

const TopicListItem: React.FunctionComponent<TopicListitemHeader> = ({
  topic
}) => {
  const firebase = useFirebase();

  const [profilePics, setProfilePics] = useState<string[]>([]);

  useEffect(() => {
    // Get profile pictures for joined people
    let joined = Object.keys(topic.participants || {});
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
  }, [topic.participants]);

  const communityCapitalized =
    topic.categoryId.charAt(0).toUpperCase() + topic.categoryId.slice(1);

  const profilePicElements = profilePics.map(photoId => {
    return (
      <div className="card-footer-avatar" key={photoId}>
        <div>
          <Image
            publicId={photoId}
            height="30"
            width="30"
            radius="max"
            crop="fit"
          />
        </div>
      </div>
    );
  });

  return (
    <Link href={`/communities/${topic.categoryId}/topics/${topic.id}`}>
      <div className="col-md-4 col-sm-6">
        <div className="card topic-card">
          <div className="card-header"></div>
          <div className="card-img">
            <Image
              className="media-photo media-cover"
              publicId={topic.pictures[0]}
              height="600"
              width="600"
              crop="fit"
            />
          </div>
          <div className="card-body">
            <h3 className="topic-details-name">
              <a href="#">{topic.name}</a>
            </h3>
            <div className="topic-details-brand">
              in{" "}
              <Link href={`/communities/${topic.categoryId}`}>
                <a>{communityCapitalized}</a>
              </Link>
            </div>
          </div>
          <div className="card-footer">
            <div
              className="footer-left-side"
              style={{ paddingTop: 10, paddingBottom: 5 }}
            >
              <div className="feed-card-footer">{profilePicElements}</div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TopicListItem;
