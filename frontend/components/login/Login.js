import React, { useState, useContext, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import Firebase, { FirebaseContext } from "../Firebase";
import Link from 'next/link';
import { useRouter } from 'next/router';
import { isValidEmail, isValidPassword } from './validators'
import Collection from '../../Collection';
import User from '../../models/user';

const Login = (props) => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const [emailHasBeenFocused, didFocusEmail] = useState(false)
    const [passwordHasBeenFocused, didFocusPassword] = useState(false)

    const router = useRouter()

    /**
     * @type {Firebase}
     */
    const firebase = useContext(FirebaseContext)
    const [user] = useAuthState(firebase.auth)

    useEffect(() => {
        checkIfUserExistsInDb()
    }, [user])

    //#region Focus handlers
    const emailFocusHandler = () => {
        didFocusEmail(true);
    }

    const passwordFocusHandler = () => {
        didFocusPassword(true);
    }
    //#endregion


    /**
     * Checks if the user is logged in. If they are, the function checks if they have an assigned username.
     * If they do, they are sent to the homepage.
     * If they are logged in, but they do not have a set username, they will be sent to that page.
     */
    const checkIfUserExistsInDb = async () => {
        if (user) {
            // User is already logged in
            const dbResult = await firebase.firestore.collection(Collection.Users).doc(user.uid).get()
            if (dbResult.exists) {
                const user = new User(dbResult.data())
                if (user.username) {
                    router.replace('/')
                } else {
                    router.replace('/setUsername')
                }
            } else {
                router.replace('/setUsername')
            }
        }
    }

    /**
     * 
     * @param {MouseEvent} event 
     */
    const performLogin = async (event) => {
        event.preventDefault();

        if (!(isValidEmail(email) && isValidPassword(password))) {
            // Turn on errors event if the user didn't already click on the fields
            emailFocusHandler();
            passwordFocusHandler();
            return
        }

        try {
            await firebase.auth.signInWithEmailAndPassword(email, password);
        } catch (e) {
            switch (e.code) {
                case 'auth/invalid-email':
                    alert('The specified email address is not valid.')
                    break
                case 'auth/user-not-found':
                    alert('We could not find an account for the specified email address')
                    break
                case 'auth/wrong-password':
                    alert('The specified password is incorrect')
                    break
                default:
                    if (e.message) {
                        alert(e.message)
                    } else {
                        alert("An unknown error has occured");
                    }
                    break
            }
        }

    }

    const loginWithFacebook = async (event) => {
        event.preventDefault();
        const provider = new firebase.FacebookAuthProvider()
        provider.setCustomParameters({
            'display': 'popup'
        })

        try {
            await firebase.auth.signInWithPopup(provider)
        } catch (e) {
            switch (e.code) {
                case 'auth/account-exists-with-different-credential':
                    alert('E-mail is used with a different sign in system')
                    break
                default:
                    if (e.message) {
                        alert(e.message)
                    } else {
                        alert("An unknown error has occured");
                    }
                    break
            }
        }
    }

    const loginWithTwitter = async (event) => {
        event.preventDefault();
        const provider = new firebase.TwitterAuthProvider()

        try {
            await firebase.auth.signInWithPopup(provider)
        } catch (e) {
            switch (e.code) {
                case 'auth/account-exists-with-different-credential':
                    alert('E-mail is used with a different sign in system')
                    break
                default:
                    if (e.message) {
                        alert(e.message)
                    } else {
                        alert("An unknown error has occured");
                    }
                    break
            }
        }
    }

    return (
        <div>
            <style jsx>{`
                .error {
                    border-style: solid;
                    border-color: red;
                }
            `}
            </style>

            <form onSubmit={performLogin}>
                <label htmlFor="email">Email address</label>
                <input
                    type="text"
                    id="email"
                    onBlur={emailFocusHandler}
                    className={!emailHasBeenFocused || isValidEmail(email) ? '' : 'error'}
                    placeholder="Email address"
                    onChange={(event) => setEmail(event.target.value)} />
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    onBlur={passwordFocusHandler}
                    className={!passwordHasBeenFocused || isValidPassword(password) ? '' : 'error'}
                    placeholder="Password"
                    onChange={(event) => setPassword(event.target.value)} />
                <Link href="/forgotPassword" prefetch={false}>
                    <a>Forgot password?</a>
                </Link>
                <button onClick={loginWithFacebook}>Sign in with Facebook</button>
                <button onClick={loginWithTwitter}>Sign in with Twitter</button>
                <button type="submit">Sign in</button>
            </form>
        </div>
    )
};

export default Login