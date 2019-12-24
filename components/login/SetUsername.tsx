import React, { useState, useEffect } from "react";
import { useFirebase } from "../Firebase";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import Collection from "../../Collection";
import axios from "axios";
import { isValidUsername } from "./validators";
import { UserRole } from "../../models/user";

const SetUsername = () => {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const [usernameHasBeenFocused, didFocusUsername] = useState(false);

  const firebase = useFirebase();
  const [user, userLoading] = useAuthState(firebase.auth);

  useEffect(() => {
    if (!user) {
      return;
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
            id: user.uid,
            username: username,
            photoId: imageId,
            role: UserRole.User,
            createDate: firebase.FieldValue.serverTimestamp()
          },
          { merge: true }
        );
      router.replace("/communities/edit");
    } catch (e) {
      console.error(e);
      alert(e);
    }
  };

  if (userLoading) {
    return <p>User loading...</p>;
  }

  const hasError = usernameHasBeenFocused && !isValidUsername(username);
  return (
    <div className="container set-username-container">
      <h3 className="text-center">Hi{" " + fullName},</h3>
      <img
        src={photoUrl}
        className="set-username-profile-picture"
        alt="User profile picture"
      />
      <div
        className={
          "input-group username-input " + (hasError ? "has-error" : "")
        }
      >
        <label htmlFor="username">Username</label>
        <input
          type="text"
          id="username"
          placeholder="Username"
          className={"form-control " + (hasError ? "danger" : "")}
          onBlur={usernameFocusHandler}
          onChange={event => setUsername(event.target.value)}
        />
        {hasError ? (
          <div className="form-control-feedback">
            Please make sure the username is at least 4 characters long.
          </div>
        ) : (
          <></>
        )}
      </div>

      <button className="btn btn-primary" type="button" onClick={start}>
        Start
      </button>
    </div>
  );
};

export default SetUsername;
