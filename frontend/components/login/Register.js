import React, { useState, useContext } from 'react';
import Firebase, { FirebaseContext } from '../Firebase';

const Register = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");

    /**
     * @type {Firebase}
     */
    const firebase = useContext(FirebaseContext);

    /**
     * 
     * @param {MouseEvent} event 
     */
    const performRegistration = async (event) => {
        try {
            event.preventDefault();
            const result = await firebase.auth.createUserWithEmailAndPassword(email, password);
            alert('Done');
        } catch (e) {
            alert(e);
        }
    }

    return (
        <form>
            <input type="text" placeholder="E-mail" onChange={event => setEmail(event.target.value)}></input>
            <input type="text" placeholder="Username" onChange={event => setPassword(event.target.value)}></input>
            <input type="password" placeholder="Password" onChange={event => setUsername(event.target.value)}></input>
            <input type="submit" onClick={performRegistration}></input>
        </form>
    )
}

export default Register