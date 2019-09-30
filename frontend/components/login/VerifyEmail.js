import React, { useContext, useEffect } from 'react';
import Firebase, { FirebaseContext } from "../Firebase";
import { useRouter } from 'next/router';

const VerifyEmail = ({ code }) => {

    const router = useRouter();

    /**
     * @type Firebase
     */
    const firebase = useContext(FirebaseContext);

    useEffect(() => {
        if (!code) {
            router.replace('/login')
        }

        firebase.auth.applyActionCode(code).then(() => {
            router.replace('/')
        }).catch(e => {
            alert("The validation code is invalid. Please try resending the confirmation email.")
            router.replace('/')
        })

    }, [])

    return (
        <div>
            <p>Confirming e-mail...</p>
        </div>
    )
}

export default VerifyEmail