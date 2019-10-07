import React, { useState, useContext, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import Firebase, { FirebaseContext } from "../Firebase";
import { isValidEmail, isValidPassword, isValidUsername } from "./validators";
<<<<<<< HEAD
=======
import Collection from "../../Collection";
>>>>>>> action_add

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
<<<<<<< HEAD
=======
  const [photoId, setPhotoId] = useState("");
>>>>>>> action_add

  const [emailHasBeenFocused, didFocusEmail] = useState(false);
  const [passwordHasBeenFocused, didFocusPassword] = useState(false);
  const [usernameHasBeenFocused, didFocusUsername] = useState(false);

  const router = useRouter();

  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);
  const [user] = useAuthState(firebase.auth);
<<<<<<< HEAD

  useEffect(() => {
    if (user) {
      performSignUp();
    }
  }, [user]);

  //#region Focus handlers
  const emailFocusHandler = () => {
    didFocusEmail(true);
  };

  const passwordFocusHandler = () => {
    didFocusPassword(true);
  };

  const usernameFocusHandler = () => {
    didFocusUsername(true);
  };
  //#endregion

  /**
   * Signs the user up if they have pressed the button, or redirects them to the home page
   * if they try to access this page while logged in.
   */
  const performSignUp = async () => {
    if (username) {
      await firebase.firestore
        .collection(Collection.Users)
        .doc(user.uid)
        .set(
          {
            username: username
          },
          { merge: true }
        );
    }
    router.replace("/");
  };

  /**
   *
   * @param {MouseEvent} event
   */
  const performRegistration = async event => {
    event.preventDefault();

    if (
      !(
        isValidEmail(email) &&
        isValidPassword(password) &&
        isValidUsername(username)
      )
    ) {
      // Turn on errors event if the user didn't already click on the fields
      emailFocusHandler();
      passwordFocusHandler();
      usernameFocusHandler();
      return;
    }

    try {
      const authResult = await firebase.auth.createUserWithEmailAndPassword(
        email,
        password
      );
      authResult.user.sendEmailVerification();
    } catch (e) {
      switch (e.code) {
        case "auth/email-already-in-use":
          alert("The specified e-mail address is already in use.");
          break;
        case "auth/invalid-email":
          alert("The specified e-mail address is invalid.");
          break;
        case "auth/weak-password":
          alert("The specified password is too weak.");
          break;
        default:
          if (e.message) {
            alert(e.message);
          } else {
            alert("An unknown error has occured");
          }
          break;
      }
    }
=======

  useEffect(() => {
    /**
     * Signs the user up if they have pressed the button, or redirects them to the home page
     * if they try to access this page while logged in.
     */
    const performSignUp = async () => {
      if (username) {
        await firebase.firestore
          .collection(Collection.Users)
          .doc(user.uid)
          .set(
            {
              username: username,
              photoId: photoId
            },
            { merge: true }
          );
      }
      router.replace("/");
    };

    if (user) {
      performSignUp();
    }
  }, [user, firebase.firestore, photoId, router, username]);

  //#region Focus handlers
  const emailFocusHandler = () => {
    didFocusEmail(true);
  };

  const passwordFocusHandler = () => {
    didFocusPassword(true);
  };

  const usernameFocusHandler = () => {
    didFocusUsername(true);
  };
  //#endregion

  const selectProfilePicture = () => {
    const cloudName = process.env.cloudinaryCloudName;
    window.cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "profile_pictures",
        multiple: false,
        cropping: true,
        gravity: "faces",
        croppingAspectRatio: 1,
        clientAllowedFormats: ["png", "jpg"],
        maxImageWidth: 512,
        maxImageHeight: 512,
        thumbnails: ".uploaded",
        theme: "minimal",
        thumbnailTransformation: {
          width: 100,
          height: 100,
          radius: "max",
          crop: "limit"
        }
      },
      (error, result) => {
        // Magic strings + JS = love
        if (result.event === "success") {
          setPhotoId(result.info.public_id);
        }
      }
    );
  };

  /**
   *
   * @param {MouseEvent} event
   */
  const performRegistration = async event => {
    event.preventDefault();

    if (
      !(
        isValidEmail(email) &&
        isValidPassword(password) &&
        isValidUsername(username)
      )
    ) {
      // Turn on errors event if the user didn't already click on the fields
      emailFocusHandler();
      passwordFocusHandler();
      usernameFocusHandler();
      return;
    }

    try {
      const authResult = await firebase.auth.createUserWithEmailAndPassword(
        email,
        password
      );
      authResult.user.sendEmailVerification();
    } catch (e) {
      switch (e.code) {
        case "auth/email-already-in-use":
          alert("The specified e-mail address is already in use.");
          break;
        case "auth/invalid-email":
          alert("The specified e-mail address is invalid.");
          break;
        case "auth/weak-password":
          alert("The specified password is too weak.");
          break;
        default:
          if (e.message) {
            alert(e.message);
          } else {
            alert("An unknown error has occured");
          }
          break;
      }
    }
>>>>>>> action_add
  };

  return (
    <div>
      <style jsx>
        {`
          .error {
            border-style: solid;
            border-color: red;
          }
<<<<<<< HEAD
=======
          .uploaded {
            height: 100px;
            width: 100px;
          }
>>>>>>> action_add
        `}
      </style>
      <form onSubmit={performRegistration} noValidate>
        <label htmlFor="email">Email address</label>
        <input
          type="email"
          id="email"
          onBlur={emailFocusHandler}
          placeholder="E-mail"
          className={!emailHasBeenFocused || isValidEmail(email) ? "" : "error"}
          onChange={event => setEmail(event.target.value)}
        ></input>
        <label htmlFor="username">Username</label>
        <input
          type="text"
          id="username"
          onBlur={usernameFocusHandler}
          className={
            !usernameHasBeenFocused || isValidUsername(username) ? "" : "error"
          }
          placeholder="Username"
          onChange={event => setUsername(event.target.value)}
        ></input>
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          className={
            !passwordHasBeenFocused || isValidPassword(password) ? "" : "error"
          }
          onBlur={passwordFocusHandler}
          placeholder="Password"
          onChange={event => setPassword(event.target.value)}
        ></input>
        <button type="submit">Register</button>
      </form>
<<<<<<< HEAD
=======
      <button onClick={selectProfilePicture}>Profile picture</button>
      <div className="uploaded"></div>
>>>>>>> action_add
    </div>
  );
};

export default Register;
