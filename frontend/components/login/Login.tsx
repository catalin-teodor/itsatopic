import React, { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase";
import Link from "next/link";
import { useRouter } from "next/router";
import { isValidEmail, isValidPassword } from "./validators";
import Collection from "../../Collection";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailHasError, setEmailHasError] = useState(false);
  const [passwordHasError, setPasswordHasError] = useState(false);

  const router = useRouter();

  const firebase = useFirebase();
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

  /**
   *
   * @param {MouseEvent} event
   */
  const performLogin = async event => {
    event.preventDefault();

    if (!isValidEmail(email)) {
      setEmailHasError(true);
      return;
    }

    if (!isValidPassword(password)) {
      setPasswordHasError(true);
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
    <div className="container login-container">
      <div className="row">
        <h1 className="text-center">Sign in</h1>
      </div>

      <div className="row d-flex justify-content-between">
        <div className="col-md-6">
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

          <div className="row d-flex">
            <button
              className="btn btn-primary btn-sm login-button"
              onClick={performLogin}
            >
              Sign in
            </button>
            <Link href="/register">
              <button className="btn btn-primary btn-sm login-button">
                Sign up
              </button>
            </Link>
          </div>

          <div className="row d-flex">
            <button
              className="btn btn-default btn-sm login-button"
              onClick={loginWithGoogle}
            >
              Sign in with Google
            </button>
          </div>
          {/* <div className="row d-flex">
            <button
              className="btn btn-default btn-sm login-button"
              onClick={loginWithFacebook}
            >
              Sign in with Facebook
            </button>
          </div>
          <div className="row d-flex">
            <button
              className="btn btn-default btn-sm login-button"
              onClick={loginWithTwitter}
            >
              Sign in with Twitter
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default Login;
