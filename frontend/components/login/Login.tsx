import React, { useState, useContext, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import Firebase, { FirebaseContext } from "../Firebase";
import Link from "next/link";
import { useRouter } from "next/router";
import { isValidEmail, isValidPassword } from "./validators";
import Collection from "../../Collection";
import Avatar from "@material-ui/core/Avatar";
import Button from "@material-ui/core/Button";
import CssBaseline from "@material-ui/core/CssBaseline";
import TextField from "@material-ui/core/TextField";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Checkbox from "@material-ui/core/Checkbox";
import MaterialLink from "@material-ui/core/Link";
import Grid from "@material-ui/core/Grid";
import Box from "@material-ui/core/Box";
import LockOutlinedIcon from "@material-ui/icons/LockOutlined";
import Typography from "@material-ui/core/Typography";
import { makeStyles } from "@material-ui/core/styles";
import Container from "@material-ui/core/Container";
import { linkSync } from "fs";

const useStyles = makeStyles(theme => ({
  // "@global": {
  //   body: {
  //     backgroundColor: theme.palette.common.white
  //   }
  // },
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
    marginTop: theme.spacing(1)
  },
  submit: {
    margin: theme.spacing(3, 0, 2)
  },
  social: {
    marginTop: theme.spacing(1)
  },

  facebook: {
    marginTop: theme.spacing(1),
    backgroundColor: "#4267B2",
    "&:hover": {
      background: "#3B5DA0"
    }
  },
  twitter: {
    marginTop: theme.spacing(1),
    backgroundColor: "#1DA1F2",
    "&:hover": {
      background: "#006DBF"
    }
  },
  google: {
    marginTop: theme.spacing(1),
    backgroundColor: "#CB4023",
    "&:hover": {
      background: "#9e301a"
    }
  }
}));

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailHasBeenFocused, didFocusEmail] = useState(false);
  const [passwordHasBeenFocused, didFocusPassword] = useState(false);

  const router = useRouter();
  const classes = useStyles({});

  /**
   * @type {Firebase}
   */
  const firebase = useContext(FirebaseContext);
  const [user] = useAuthState(firebase.auth);

  useEffect(() => {
    /**
     * Checks if the user is logged in. If they are, the function checks if they have an assigned username.
     * If they do, they are sent to the homepage.
     * If they are logged in, but they do not have a set username, they will be sent to that page.
     */
    const checkIfUserExistsInDb = async () => {
      if (user) {
        // User is already logged in
        const dbResult = await firebase.firestore
          .collection(Collection.Users)
          .doc(user.uid)
          .get();
        if (dbResult.exists) {
          const user = dbResult.data();
          if (user.username) {
            router.replace("/");
          } else {
            router.replace("/setUsername");
          }
        } else {
          router.replace("/setUsername");
        }
      }
    };

    checkIfUserExistsInDb();
  }, [user, firebase.firestore, router]);

  //#region Focus handlers
  const emailFocusHandler = () => {
    didFocusEmail(true);
  };

  const passwordFocusHandler = () => {
    didFocusPassword(true);
  };
  //#endregion

  /**
   *
   * @param {MouseEvent} event
   */
  const performLogin = async event => {
    event.preventDefault();

    if (!(isValidEmail(email) && isValidPassword(password))) {
      // Turn on errors event if the user didn't already click on the fields
      emailFocusHandler();
      passwordFocusHandler();
      return;
    }

    try {
      await firebase.auth.signInWithEmailAndPassword(email, password);
    } catch (e) {
      switch (e.code) {
        case "auth/invalid-email":
          alert("The specified email address is not valid.");
          break;
        case "auth/user-not-found":
          alert("We could not find an account for the specified email address");
          break;
        case "auth/wrong-password":
          alert("The specified password is incorrect");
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

  const loginWithFacebook = async event => {
    event.preventDefault();
    const provider = new firebase.FacebookAuthProvider();
    provider.setCustomParameters({
      display: "popup"
    });

    try {
      await firebase.auth.signInWithPopup(provider);
    } catch (e) {
      switch (e.code) {
        case "auth/account-exists-with-different-credential":
          alert("E-mail is used with a different sign in system");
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

  const loginWithTwitter = async event => {
    event.preventDefault();
    const provider = new firebase.TwitterAuthProvider();

    try {
      await firebase.auth.signInWithPopup(provider);
    } catch (e) {
      switch (e.code) {
        case "auth/account-exists-with-different-credential":
          alert("E-mail is used with a different sign in system");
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

  const loginWithGoogle = async event => {
    event.preventDefault();
    const provider = new firebase.GoogleAuthProvider();

    try {
      await firebase.auth.signInWithPopup(provider);
    } catch (e) {
      switch (e.code) {
        case "auth/account-exists-with-different-credential":
          alert("E-mail is used with a different sign in system");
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
    <Container component="main" maxWidth="xs">
      <div className={classes.paper}>
        <Avatar className={classes.avatar}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign in
        </Typography>
        <form className={classes.form} onSubmit={performLogin} noValidate>
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            onBlur={emailFocusHandler}
            error={!isValidEmail(email)}
            onChange={event => setEmail(event.target.value)}
            autoFocus
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            onBlur={passwordFocusHandler}
            error={!isValidPassword(password)}
            onChange={event => setPassword(event.target.value)}
          />
          <FormControlLabel
            control={<Checkbox value="remember" color="primary" />}
            label="Remember me"
          />
          <Button
            type="submit"
            fullWidth
            color="primary"
            variant="contained"
            className={classes.submit}
          >
            Sign In
          </Button>

          <Button
            fullWidth
            variant="contained"
            color="primary"
            className={classes.facebook}
            onClick={loginWithFacebook}
          >
            Sign in with Facebook
          </Button>

          <Button
            fullWidth
            variant="contained"
            color="primary"
            className={classes.twitter}
            onClick={loginWithTwitter}
          >
            Sign in with Twitter
          </Button>

          <Button
            fullWidth
            variant="contained"
            color="primary"
            className={classes.google}
            onClick={loginWithGoogle}
          >
            Sign in with Google
          </Button>
          <Grid container className={classes.social}>
            <Grid item xs>
              <MaterialLink href="/forgotPassword" variant="body2">
                Forgot password?
              </MaterialLink>
            </Grid>
            <Grid item>
              <MaterialLink href="/register" variant="body2">
                {"Don't have an account? Sign Up"}
              </MaterialLink>
            </Grid>
          </Grid>
        </form>
      </div>
    </Container>
  );
};

export default Login;
