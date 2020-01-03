import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase";
import {
  isValidEmail,
  isValidPassword,
  isValidUsername,
  isValidName
} from "./validators";
import Collection from "../../Collection";
import { UserRole } from "../../models/user";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [photoId, setPhotoId] = useState("");

  const [emailHasError, setEmailHasError] = useState(false);
  const [passwordHasError, setPasswordHasError] = useState(false);
  const [usernameHasError, setUsernameHasError] = useState(false);
  const [firstNameHasError, setFirstnameHasError] = useState(false);
  const [lastNameHasError, setLastnameHasError] = useState(false);

  const router = useRouter();
  const firebase = useFirebase();
  const [user] = useAuthState(firebase.auth);

  useEffect(() => {
    /**
     * Signs the user up if they have pressed the button, or redirects them to the home page
     * if they try to access this page while logged in.
     */
    const performSignUp = async () => {
      if (username) {
        const batch = firebase.firestore.batch();
        batch.set(
          firebase.firestore.collection(Collection.Users).doc(user.uid),
          {
            username: username,
            photoId: photoId,
            role: UserRole.User,
            id: user.uid,
            createDate: firebase.FieldValue.serverTimestamp()
          },
          { merge: true }
        );
        batch.set(
          firebase.firestore.collection(Collection.UserPrivate).doc(user.uid),
          {
            email,
            firstName,
            lastName,
            notifications: {
              email: true,
              push: true
            },
            notificationTokens: {}
          },
          { merge: true }
        );
        await batch.commit();
      }
      router.replace("/communities/edit");
    };

    if (user) {
      performSignUp();
    }
  }, [
    user,
    firebase.firestore,
    firebase.FieldValue,
    photoId,
    router,
    username,
    firstName,
    lastName,
    email
  ]);

  const selectProfilePicture = () => {
    const cloudName = process.env.cloudinaryCloudName;
    (window as any).cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "profile_pictures",
        multiple: false,
        cropping: true,
        gravity: "faces",
        croppingAspectRatio: 1,
        showSkipCropButton: false,
        clientAllowedFormats: ["png", "jpg"],
        maxImageWidth: 512,
        sources: ["local", "url", "image_search", "facebook"],
        googleApiKey: process.env.googleImageSearchApiKey,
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

    if (!isValidEmail(email)) {
      setEmailHasError(true);
      return;
    }

    if (!isValidUsername(username)) {
      setUsernameHasError(true);
      return;
    }

    if (!isValidPassword(password)) {
      setPasswordHasError(true);
      return;
    }

    if (!isValidName(firstName)) {
      setFirstnameHasError(true);
      return;
    }

    if (!isValidName(lastName)) {
      setLastnameHasError(true);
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
  };

  return (
    <div className="container">
      <div className="row">
        <h1 className="text-center">Sign up</h1>
      </div>
      <div className="row">
        <div className="col-md-6">
          <div
            className={
              firstNameHasError ? "row form-group has-error" : "row form-group"
            }
          >
            <label htmlFor="firstNameField">First name</label>
            <input
              type="text"
              className={
                firstNameHasError
                  ? "form-control form-control-danger"
                  : "form-control"
              }
              id="firstNameField"
              placeholder="First name"
              required
              value={firstName}
              onChange={event => {
                setFirstName(event.target.value);
                // Dismiss any errors
                setFirstnameHasError(false);
              }}
            />
          </div>
          <div
            className={
              lastNameHasError ? "row form-group has-error" : "row form-group"
            }
          >
            <label htmlFor="lastNameField">Last name</label>
            <input
              type="text"
              className={
                lastNameHasError
                  ? "form-control form-control-danger"
                  : "form-control"
              }
              id="lastNameField"
              placeholder="Last name"
              required
              value={lastName}
              onChange={event => {
                setLastName(event.target.value);
                // Dismiss any errors
                setLastnameHasError(false);
              }}
            />
          </div>
          <div
            className={
              usernameHasError ? "row form-group has-error" : "row form-group"
            }
          >
            <label htmlFor="usernameField">Username</label>
            <input
              className={
                usernameHasError
                  ? "form-control form-control-danger"
                  : "form-control"
              }
              id="usernameField"
              placeholder="Username"
              required
              value={username}
              onChange={event => {
                setUsername(event.target.value);
                // Dismiss any errors
                setUsernameHasError(false);
              }}
            />
          </div>
          <div
            className={
              emailHasError ? "row form-group has-error" : "row form-group"
            }
          >
            <label htmlFor="emailField">Email address</label>
            <input
              type="email"
              className={
                emailHasError
                  ? "form-control form-control-danger"
                  : "form-control"
              }
              id="emailField"
              placeholder="Email"
              autoComplete="email"
              required
              value={email}
              onChange={event => {
                setEmail(event.target.value);
                // Dismiss any errors
                setEmailHasError(false);
              }}
            />
          </div>
          <div
            className={
              passwordHasError ? "row form-group has-error" : "row form-group"
            }
          >
            <label htmlFor="passwordField">Password</label>
            <input
              type="password"
              className={
                passwordHasError
                  ? "form-control form-control-danger"
                  : "form-control"
              }
              id="passwordField"
              placeholder="Password"
              autoComplete="password"
              required
              value={password}
              onChange={event => {
                setPassword(event.target.value);
                // Dismiss any errors
                setPasswordHasError(false);
              }}
            />
          </div>
        </div>
        <div className="col-md-6 d-flex">
          <div className="register-profile-picture">
            <div className="uploaded"></div>
            <button className="btn btn-primary" onClick={selectProfilePicture}>
              Select profile picture
            </button>
          </div>
        </div>
      </div>
      <div className="row">
        <button className="btn btn-primary" onClick={performRegistration}>
          Sign up
        </button>
      </div>
    </div>
  );
};

export default Register;
