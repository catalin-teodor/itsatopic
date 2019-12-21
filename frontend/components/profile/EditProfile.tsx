import React, { useState, useEffect, useCallback } from "react";
import { Image } from "cloudinary-react";
import { CategoryList } from "./CategoryList";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { usePrivateUser } from "../../hooks/usePrivateUser";
import { useFirebase } from "../Firebase";
import AddressList from "./AddressList";
import {
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@material-ui/core";
import {
  isValidEmail,
  isValidPassword,
  isValidName
} from "../login/validators";
import Collection from "../../Collection";
import firebaseLib from "firebase/app";
import "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";

enum ConfirmPasswordOperations {
  ChangeEmail,
  ChangePassword
}

const EditProfile: React.FunctionComponent = () => {
  const firebase = useFirebase();
  const [authUser, loadingAuthUser] = useAuthState(firebase.auth);
  const [currentUser, loadingCurrentUser] = useCurrentUser();
  const [privateUser, loadingPrivateUser] = usePrivateUser();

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

  const [emailHasBeenFocused, didFocusEmail] = useState(false);
  const [passwordHasBeenFocused, didFocusPassword] = useState(false);
  const [firstNameHasBeenFocused, didFocusFirstname] = useState(false);
  const [lastNameHasBeenFocused, didFocusLastname] = useState(false);

  const loadCurrentUserDetails = useEffect(() => {
    if (privateUser && !email) {
      setEmail(privateUser.email);
      setFirstName(privateUser.firstName);
      setLastName(privateUser.lastName);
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

  const selectProfilePicture = () => {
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
  };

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
    <div>
      <CategoryList></CategoryList>
      <h2>Addresses:</h2>
      <AddressList userId={currentUser.id}></AddressList>

      <label htmlFor="firstName">First name</label>
      <TextField
        type="text"
        id="firstName"
        className={
          !firstNameHasBeenFocused || isValidName(firstName) ? "" : "error"
        }
        onBlur={firstNameFocusHandler}
        placeholder="First Name"
        value={firstName}
        onChange={event => setFirstName(event.target.value)}
      ></TextField>
      <label htmlFor="lastName">Last name</label>
      <TextField
        type="text"
        id="lastName"
        className={
          !lastNameHasBeenFocused || isValidName(lastName) ? "" : "error"
        }
        onBlur={lastNameFocusHandler}
        placeholder="Last Name"
        value={lastName}
        onChange={event => setLastName(event.target.value)}
      ></TextField>

      <br />
      <button onClick={selectProfilePicture}>Profile picture</button>
      <Image publicId={photoId} height="100" width="100"></Image>

      <Button onClick={saveUserDetails}>Save user</Button>

      <h3>Change password</h3>
      <label htmlFor="newPassword">New password</label>
      <TextField
        id="newPassword"
        type="password"
        className={
          !passwordHasBeenFocused || isValidPassword(password) ? "" : "error"
        }
        onBlur={passwordFocusHandler}
        placeholder="New password"
        value={password}
        onChange={event => setPassword(event.target.value)}
      ></TextField>
      <br />
      <label htmlFor="confirmPassword">Confirm password</label>
      <TextField
        id="confirmPassword"
        placeholder="Confirm password"
        type="password"
        value={confirmedPassword}
        onChange={event => setConfirmedPassword(event.target.value)}
      ></TextField>
      <Button onClick={startChangePasswordFlow} disabled={loadingAuthUser}>
        Change password
      </Button>

      <h3>Change e-mail address</h3>
      <label htmlFor="email">Email address</label>
      <TextField
        type="email"
        id="email"
        onBlur={emailFocusHandler}
        placeholder="E-mail"
        className={!emailHasBeenFocused || isValidEmail(email) ? "" : "error"}
        value={email}
        onChange={event => setEmail(event.target.value)}
      ></TextField>
      <Button onClick={startChangeMailFlow}>Change e-mail address</Button>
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
          <TextField
            autoFocus
            margin="dense"
            id="existingPassword"
            label="Existing password"
            type="password"
            value={existingPassword}
            onChange={event => setExistingPassword(event.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmPasswordOperation(null)}>
            Cancel
          </Button>
          <Button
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
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default EditProfile;
