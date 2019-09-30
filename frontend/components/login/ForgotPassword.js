import React, { useState, useContext } from 'react'
import Firebase, { FirebaseContext } from "../Firebase"
import { isValidEmail } from './validators'

const ForgotPassword = () => {

    const [email, setEmail] = useState("")

    const [emailHasBeenFocused, didFocusEmail] = useState(false);

    /**
     * @type Firebase
     */
    const firebase = useContext(FirebaseContext)

    //#region Focus handlers
    const emailFocusHandler = () => {
        didFocusEmail(true)
    }
    //#endregion


    /**
     * @param {MouseEvent} event
     */
    const sendPasswordResetLink = async (event) => {
        event.preventDefault()

        if (!isValidEmail(email)) {
            emailFocusHandler()
            return
        }

        try {
            // TODO: Update url on-the-fly for dev and prod evnironemtns
            await firebase.auth.sendPasswordResetEmail(email);
            alert('Email sent');
        } catch (e) {
            switch (e.code) {
                case 'auth/invalid-email':
                    alert('The specified email address is not valid.')
                    break
                case 'auth/user-not-found':
                    alert('We could not find a user for the specified email address.')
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
            `}</style>
            <form onSubmit={sendPasswordResetLink} noValidate>
                <label for="email">Email address</label>
                <input
                    type="email"
                    id="email"
                    className={!emailHasBeenFocused || isValidEmail(email) ? '' : 'error'}
                    placeholder="Email"
                    onBlur={emailFocusHandler}
                    onChange={(event) => setEmail(event.target.value)} />
                <button type="button">Send reset link</button>
            </form>
        </div>
    )
}

export default ForgotPassword