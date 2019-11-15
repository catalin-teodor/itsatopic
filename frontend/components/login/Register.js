import React, { useState, useContext, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import Firebase, { FirebaseContext } from "../Firebase";
import {
  isValidEmail,
  isValidPassword,
  isValidUsername,
  isValidName
} from "./validators";
import Collection from "../../Collection";
import { UserRole } from "../../models/user";
import Avatar from "@material-ui/core/Avatar";
import Button from "@material-ui/core/Button";
import CssBaseline from "@material-ui/core/CssBaseline";
import TextField from "@material-ui/core/TextField";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Checkbox from "@material-ui/core/Checkbox";
import Link from "@material-ui/core/Link";
import Grid from "@material-ui/core/Grid";
import Box from "@material-ui/core/Box";
import LockOutlinedIcon from "@material-ui/icons/LockOutlined";
import Typography from "@material-ui/core/Typography";
import { makeStyles } from "@material-ui/core/styles";
import Container from "@material-ui/core/Container";

const useStyles = makeStyles(theme => ({
  "@global": {
    body: {
      backgroundColor: theme.palette.common.white
    }
  },
  paper: {
    marginTop: theme.spacing(8),
    display: "flex",
    flexDirection: "column",
    alignItems: "center"
  },
  avatar: {
    margin: theme.spacing(1),
    backgroundColor: theme.palette.secondary.main
  },
  form: {
    width: "100%", // Fix IE 11 issue.
    marginTop: theme.spacing(3)
  },
  submit: {
    margin: theme.spacing(3, 0, 2)
  }
}));

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [photoId, setPhotoId] = useState("");

  const [emailHasBeenFocused, didFocusEmail] = useState(false);
  const [passwordHasBeenFocused, didFocusPassword] = useState(false);
  const [usernameHasBeenFocused, didFocusUsername] = useState(false);
  const [firstNameHasBeenFocused, didFocusFirstname] = useState(false);
  const [lastNameHasBeenFocused, didFocusLastname] = useState(false);

  const router = useRouter();
  const classes = useStyles();
  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);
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
            lastName
          },
          { merge: true }
        );
        await batch.commit();
      }
      //router.replace("/");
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

  const lastNameFocusHandler = () => {
    didFocusLastname(true);
  };

  const firstNameFocusHandler = () => {
    didFocusFirstname(true);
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
  };

  return (
    <div>
      <Container component="main" maxWidth="xs">
        <Avatar className={classes.avatar}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign up
        </Typography>
        <form
          className={classes.form}
          onSubmit={performRegistration}
          noValidate
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                autoComplete="fname"
                name="firstName"
                variant="outlined"
                required
                fullWidth
                id="firstName"
                label="First Name"
                autoFocus
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                variant="outlined"
                required
                fullWidth
                id="lastName"
                label="Last Name"
                name="lastName"
                autoComplete="lname"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                variant="outlined"
                required
                fullWidth
                id="username"
                label="Username"
                name="username"
                autoComplete="username"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                variant="outlined"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                variant="outlined"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="current-password"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={<Checkbox value="allowExtraEmails" color="primary" />}
                label="I want to receive inspiration, marketing promotions and updates via email."
              />
            </Grid>
          </Grid>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            className={classes.submit}
          >
            Sign Up
          </Button>
          <Grid container justify="flex-end">
            <Grid item>
              <Link href="#" variant="body2">
                Already have an account? Sign in
              </Link>
            </Grid>
          </Grid>
        </form>
      </Container>
      <style jsx>
        {`
          .error {
            border-style: solid;
            border-color: red;
          }
          .uploaded {
            height: 100px;
            width: 100px;
          }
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
        <label htmlFor="firstName">First name</label>
        <input
          type="text"
          id="firstName"
          className={
            !firstNameHasBeenFocused || isValidName(firstName) ? "" : "error"
          }
          onBlur={firstNameFocusHandler}
          placeholder="First Name"
          value={firstName}
          onChange={event => setFirstName(event.target.value)}
        ></input>
        <label htmlFor="lastName">Last name</label>
        <input
          type="text"
          id="lastName"
          className={
            !lastNameHasBeenFocused || isValidName(lastName) ? "" : "error"
          }
          onBlur={lastNameFocusHandler}
          placeholder="Last Name"
          value={lastName}
          onChange={event => setLastName(event.target.value)}
        ></input>
        <button type="submit">Register</button>
      </form>
      <button onClick={selectProfilePicture}>Profile picture</button>
      <div className="uploaded"></div>
    </div>
  );
};

export default Register;
