import React, { useState, useContext, useEffect } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import Collection from "../../Collection";
<<<<<<< HEAD
=======
import axios from "axios";
>>>>>>> action_add
import { isValidUsername } from "./validators";

const SetUsername = () => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const [usernameHasBeenFocused, didFocusUsername] = useState(false);

  /**
   * @type Firebase
   */
  const firebase = useContext(FirebaseContext);
  const [user, userLoading] = useAuthState(firebase.auth);

  useEffect(() => {
    if (!user) {
      return;
<<<<<<< HEAD
    }
    setFullName(user.displayName);
    setPhotoUrl(user.photoURL);
  }, [user]);

  //#region Focus handlers
  const usernameFocusHandler = () => {
    didFocusUsername(true);
  };
  //#endregion

  const start = async () => {
    if (!isValidUsername(username)) {
      alert("The user name is not valid");
      return;
    }
    try {
      await firebase.firestore
        .collection(Collection.Users)
        .doc(user.uid)
        .set(
          {
            username: username,
            photoUrl: user.photoURL
          },
          { merge: true }
        );
      router.replace("/");
    } catch (e) {
      console.error(e);
      alert(e);
    }
=======
    }
    setFullName(user.displayName);
    setPhotoUrl(user.photoURL);
  }, [user]);

  //#region Focus handlers
  const usernameFocusHandler = () => {
    didFocusUsername(true);
  };
  //#endregion

  const start = async () => {
    if (!isValidUsername(username)) {
      alert("The user name is not valid");
      return;
    }
    try {
      // Upload profile picture from social network to Cloudinary
      const cloudName = process.env.cloudinaryCloudName;
      const url = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;
      const fd = new FormData();
      fd.append("upload_preset", "profile_pictures");
      fd.append("tags", "social_profile_pic");
      fd.append("file", photoUrl);

      const imageResult = await axios.post(url, fd);
      const imageId = imageResult.data.public_id;

      await firebase.firestore
        .collection(Collection.Users)
        .doc(user.uid)
        .set(
          {
            username: username,
            photoId: imageId
          },
          { merge: true }
        );
      router.replace("/");
    } catch (e) {
      console.error(e);
      alert(e);
    }
>>>>>>> action_add
  };

  if (userLoading) {
    return <p>User loading...</p>;
  }

  return (
    <div>
      <style jsx>{`
        .error {
          border-style: solid;
          border-color: red;
        }
      `}</style>
      <h1>Hi{" " + fullName},</h1>
      <img src={photoUrl} alt="User profile picture" />
      <label htmlFor="username">Username</label>
      <input
        type="text"
        id="username"
        placeholder="Username"
        className={
          !usernameHasBeenFocused || isValidUsername(username) ? "" : "error"
        }
        onBlur={usernameFocusHandler}
        onChange={event => setUsername(event.target.value)}
      />
      <button type="button" onClick={start}>
        Start
      </button>
    </div>
  );
};

export default SetUsername;
