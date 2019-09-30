import React, { useState, useContext, useEffect } from 'react';
import Firebase, { FirebaseContext } from "../Firebase";
import { useRouter } from 'next/router';
import { useAuthState } from 'react-firebase-hooks/auth';
import Collection from '../../Collection';
import { isValidUsername } from './validators';

const SetUsername = () => {

    const router = useRouter()
    const [username, setUsername] = useState("")
    const [fullName, setFullName] = useState("")
    const [photoUrl, setPhotoUrl] = useState("")

    const [usernameHasBeenFocused, didFocusUsername] = useState(false)

    /**
     * @type Firebase
     */
    const firebase = useContext(FirebaseContext);
    const [user, userLoading] = useAuthState(firebase.auth)

    useEffect(() => {
        if (!user) {
            return
        }
        setFullName(user.displayName)
        setPhotoUrl(user.photoURL)

    }, [user])

    //#region Focus handlers
    const usernameFocusHandler = () => {
        didFocusUsername(true)
    }
    //#endregion

    const start = async () => {
        if (!isValidUsername(username)) {
            alert('The user name is not valid')
            return
        }
        try {
            await firebase.firestore.collection(Collection.Users).doc(user.uid).set({
                username: username,
                photoUrl: user.photoURL
            }, { merge: true })
            router.replace('/')
        } catch (e) {
            console.error(e);
            alert(e);
        }

    }

    if (userLoading) {
        return <p>User loading...</p>
    }

    return (
        <div>
            <style jsx>{`
                .error {
                    border-style: solid;
                    border-color: red;
                }
            `}</style>
            <h1>Hi{' ' + fullName},</h1>
            <img
                src={photoUrl}
                alt="User profile picture" />
            <label htmlFor="username">Username</label>
            <input
                type="text"
                id="username"
                placeholder="Username"
                className={!usernameHasBeenFocused || isValidUsername(username) ? '' : 'error'}
                onBlur={usernameFocusHandler}
                onChange={(event) => setUsername(event.target.value)} />
            <button type="button" onClick={start}>Start</button>
        </div>
    )
}

export default SetUsername