import React, { useState, useContext, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import Firebase, { FirebaseContext } from "../Firebase";
import Link from 'next/link';
import { useRouter } from 'next/router';
import { isValidEmail, isValidPassword } from './validators'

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
        if (user) {
            // User is already logged in
            router.replace('/')
        }
    })

    //#region Focus handlers
    const emailFocusHandler = () => {
        didFocusEmail(true);
    }

    const passwordFocusHandler = () => {
        didFocusPassword(true);
    }
    //#endregion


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
            router.replace('/')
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

    };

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

                <button type="submit">Sign in</button>
            </form>
        </div>
    )
};

export default Login