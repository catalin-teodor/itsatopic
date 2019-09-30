import React, { useState, useContext } from 'react';
import Firebase, { FirebaseContext } from "../Firebase";

const ForgotPassword = () => {

    const [email, setEmail] = useState("");

    /**
     * @type Firebase
     */
    const firebase = useContext(FirebaseContext);

    const sendPasswordResetLink = async () => {
        try {
            await firebase.auth.sendPasswordResetEmail(email, {
                url: "http://localhost:3000/login"
            });
            alert('Email sent');
        } catch (e) {
            console.error(e);
            alert(e);
        }

    }

    return (
        <div>
            <input type="email" placeholder="Email" onChange={(event) => setEmail(event.target.value)} />
            <button type="button" onClick={sendPasswordResetLink}>Sebd reset link</button>
        </div>
    )
}

export default ForgotPassword