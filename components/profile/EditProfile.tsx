import React, { useState, useEffect, useCallback } from "react";
import { Image } from "cloudinary-react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { usePrivateUser } from "../../hooks/usePrivateUser";
import { useFirebase } from "../Firebase";
import AddressList from "./AddressList";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar
} from "@material-ui/core";
import Collection from "../../Collection";
import firebaseLib from "firebase/app";
import "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { usePermissions } from "../../hooks/usePermissions";
import { UserRole } from "../../models/user";
import { useRouter } from "next/router";

enum ConfirmPasswordOperations {
  ChangeEmail,
  ChangePassword
}

const EditProfile: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const router = useRouter();
  const [authUser, loadingAuthUser] = useAuthState(firebase.auth);
  const [currentUser, loadingCurrentUser] = useCurrentUser();
  const [privateUser, loadingPrivateUser] = usePrivateUser();
  const [hasPermissions, loadingPermissions] = usePermissions(UserRole.User);

  const [existingPassword, setExistingPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");
  const [confirmPasswordOperation, setConfirmPasswordOperation] = useState<
    ConfirmPasswordOperations
  >();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [photoId, setPhotoId] = useState("");

  const [mailNotifications, setMailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [notificationSnackbarText, setNotificationSnackbarText] = useState<
    string
  >(null);

  const [emailHasBeenFocused, didFocusEmail] = useState(false);
  const [passwordHasBeenFocused, didFocusPassword] = useState(false);
  const [firstNameHasBeenFocused, didFocusFirstname] = useState(false);
  const [lastNameHasBeenFocused, didFocusLastname] = useState(false);

  const loadCurrentUserDetails = useEffect(() => {
    if (privateUser && !email) {
      setEmail(privateUser.email);
      setFirstName(privateUser.firstName);
      setLastName(privateUser.lastName);

      setMailNotifications(privateUser.notifications?.email === true);
      setPushNotifications(privateUser.notifications?.push === true);
    }

    if (currentUser && !photoId) {
      setPhotoId(currentUser.photoId);
    }
  }, [currentUser, privateUser]);

  const saveUserDetails = useCallback(async () => {
    const batch = firebase.firestore.batch();
    const userRef = firebase.firestore
      .collection(Collection.Users)
      .doc(currentUser.id);
    const privateUserRef = firebase.firestore
      .collection(Collection.UserPrivate)
      .doc(currentUser.id);

    batch.update(userRef, {
      photoId
    });

    batch.update(privateUserRef, {
      firstName,
      lastName
    });

    await batch.commit();
  }, [currentUser, firebase, photoId, firstName, lastName]);

  const toggleMailNotifications = useCallback(
    (enable: boolean) => {
      const currentUserId = currentUser.id;
      firebase.firestore
        .collection(Collection.UserPrivate)
        .doc(currentUserId)
        .set(
          {
            notifications: {
              email: enable
            }
          },
          { merge: true }
        );
      setMailNotifications(enable);
      setNotificationSnackbarText("Mail notification settings changed.");
    },
    [currentUser, firebase, setMailNotifications]
  );

  const togglePushNotifications = useCallback(
    (enable: boolean) => {
      const currentUserId = currentUser.id;
      firebase.firestore
        .collection(Collection.UserPrivate)
        .doc(currentUserId)
        .set(
          {
            notifications: {
              push: enable
            }
          },
          { merge: true }
        );
      setPushNotifications(enable);
      setNotificationSnackbarText("Push notification settings changed.");
    },
    [currentUser, firebase, setPushNotifications]
  );

  const startChangePasswordFlow = useCallback(() => {
    setConfirmPasswordOperation(ConfirmPasswordOperations.ChangePassword);
  }, []);

  const startChangeMailFlow = useCallback(() => {
    setConfirmPasswordOperation(ConfirmPasswordOperations.ChangeEmail);
  }, []);

  const changePassword = useCallback(async () => {
    const cred = firebaseLib.auth.EmailAuthProvider.credential(
      authUser.email,
      existingPassword
    );
    try {
      await authUser.reauthenticateWithCredential(cred);

      await authUser.updatePassword(password);
      setPassword("");
      setConfirmedPassword("");
    } catch (e) {
      alert(e);
    }
  }, [authUser, existingPassword, password]);

  const changeEmail = useCallback(async () => {
    const cred = firebaseLib.auth.EmailAuthProvider.credential(
      authUser.email,
      existingPassword
    );
    try {
      await authUser.reauthenticateWithCredential(cred);

      await authUser.updateEmail(email);
      await authUser.sendEmailVerification();
    } catch (e) {
      alert(e);
    }
  }, [authUser, email, existingPassword]);

  const selectProfilePicture = useCallback(() => {
    const cloudName = process.env.cloudinaryCloudName;
    (window as any).cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "profile_pictures",
        multiple: false,
        cropping: true,
        sources: ["local", "url", "image_search", "facebook"],
        googleApiKey: process.env.googleImageSearchApiKey,
        gravity: "faces",
        croppingAspectRatio: 1,
        clientAllowedFormats: ["png", "jpg"],
        maxImageWidth: 512,
        maxImageHeight: 512,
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
  }, [setPhotoId]);

  if (loadingPermissions || loadingAuthUser) {
    return (
      <div className="container">
        <p>Loading...</p>
      </div>
    );
  }

  if (!hasPermissions || !authUser) {
    router.replace("/login");
    return <></>;
  }

  const isUsingPassword = authUser.providerData[0].providerId === "password";

  //#region Focus handlers
  const emailFocusHandler = () => {
    didFocusEmail(true);
  };

  const passwordFocusHandler = () => {
    didFocusPassword(true);
  };

  const lastNameFocusHandler = () => {
    didFocusLastname(true);
  };

  const firstNameFocusHandler = () => {
    didFocusFirstname(true);
  };
  //#endregion

  if (loadingCurrentUser || loadingPrivateUser) {
    return <p>Loading...</p>;
  }
  if (!currentUser) {
    return <p>Error loading current user</p>;
  }

  return (
    <div className="container profile-page">
      <Snackbar
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left"
        }}
        open={notificationSnackbarText != null}
        autoHideDuration={5000}
        onClose={() => setNotificationSnackbarText(null)}
        ContentProps={{
          "aria-describedby": "notification-snackbar-message-id"
        }}
        message={
          <span id="notification-snackbar-message-id">
            {notificationSnackbarText}
          </span>
        }
      />
      <div className="row">
        <div className="col-md-6 col-sm-12 d-flex profile-image-section">
          <div className="d-flex profile-image-section">
            <Image
              publicId={photoId}
              radius="max"
              height="100"
              crop="fit"
              gravity="faces"
              width="100"
            ></Image>
            <button className="btn btn-primary" onClick={selectProfilePicture}>
              Change profile picture
            </button>
          </div>

          <div className="input-group">
            <label htmlFor="firstName">First name</label>
            <input
              className="form-control"
              type="text"
              id="firstName"
              onBlur={firstNameFocusHandler}
              value={firstName}
              onChange={event => setFirstName(event.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="lastName">Last name</label>
            <input
              className="form-control"
              type="text"
              id="lastName"
              onBlur={lastNameFocusHandler}
              value={lastName}
              onChange={event => setLastName(event.target.value)}
            />
          </div>

          <button className="btn btn-primary" onClick={saveUserDetails}>
            Save user
          </button>

          {isUsingPassword ? (
            <>
              <div className="input-group">
                <h4>Change password</h4>
                <label htmlFor="newPassword">New password</label>
                <input
                  id="newPassword"
                  className="form-control"
                  type="password"
                  onBlur={passwordFocusHandler}
                  placeholder="New password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                ></input>
              </div>
              <div className="input-group">
                <label htmlFor="confirmPassword">Confirm password</label>
                <input
                  id="confirmPassword"
                  placeholder="Confirm password"
                  type="password"
                  className="form-control"
                  value={confirmedPassword}
                  onChange={event => setConfirmedPassword(event.target.value)}
                ></input>
              </div>
              <button
                className="btn btn-primary"
                onClick={startChangePasswordFlow}
                disabled={loadingAuthUser}
              >
                Change password
              </button>

              <h4>Change e-mail address</h4>
              <div className="input-group">
                <label htmlFor="email">Email address</label>
                <input
                  type="email"
                  id="email"
                  className="form-control"
                  onBlur={emailFocusHandler}
                  placeholder="E-mail"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                ></input>
              </div>
              <button className="btn btn-primary" onClick={startChangeMailFlow}>
                Change e-mail address
              </button>
            </>
          ) : (
            <></>
          )}
        </div>
        <div className="col-md-6 col-sm-12">
          {" "}
          <h4>Addresses:</h4>
          <AddressList userId={currentUser.id}></AddressList>
          <h4>Notification settings</h4>
          <div className="checkbox">
            <label className="c-input c-checkbox">
              <input
                type="checkbox"
                checked={mailNotifications}
                onChange={event =>
                  toggleMailNotifications(event.target.checked)
                }
              />
              <span className="c-indicator"></span>
              E-mail
            </label>
          </div>
          <div className="checkbox">
            <label className="c-input c-checkbox">
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={event =>
                  togglePushNotifications(event.target.checked)
                }
              />
              <span className="c-indicator"></span>
              Web push
            </label>
          </div>
        </div>
      </div>
      <Dialog
        open={confirmPasswordOperation != null}
        onClose={() => setConfirmPasswordOperation(null)}
        aria-labelledby="confirm-password-title"
      >
        <DialogTitle id="confirm-password-title">Confirm password</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please confirm your password in order to execute the requested
            opeartion.
          </DialogContentText>
          <div className="input-group">
            <label htmlFor="existingPassword">Existing password</label>
            <input
              autoFocus
              id="existingPassword"
              type="password"
              value={existingPassword}
              onChange={event => setExistingPassword(event.target.value)}
              className="form-control"
            />
          </div>
        </DialogContent>
        <DialogActions>
          <button
            className="btn btn-default"
            onClick={() => setConfirmPasswordOperation(null)}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={async () => {
              switch (confirmPasswordOperation) {
                case ConfirmPasswordOperations.ChangeEmail:
                  await changeEmail();
                  break;
                case ConfirmPasswordOperations.ChangePassword:
                  await changePassword();
                  break;
              }
              setConfirmPasswordOperation(null);
            }}
          >
            Go
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default EditProfile;
