import React, { useState, useContext } from 'react';
import Firebase, { FirebaseContext } from "../Firebase";
import Link from 'next/link';

const Login = (props) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    /**
     * @type {Firebase}
     */
    const firebase = useContext(FirebaseContext);

    const performLogin = async () => {
        try {
            const res = await firebase.auth.signInWithEmailAndPassword(email, password);
        } catch (e) {
            alert('A');
        }

    };

    return (
        <div>
            <input type="text" placeholder="Email address" onChange={(event) => setEmail(event.target.value)} />
            <input type="password" placeholder="Password" onChange={(event) => setPassword(event.target.value)} />
            <Link href="/forgotPassword">
                <a>Forgot password?</a>
            </Link>

            <input type="submit" onClick={performLogin} />
        </div>
    )
};

export default Login