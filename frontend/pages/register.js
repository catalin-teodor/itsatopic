import React from 'react';
import Register from '../components/login/Register'
import Firebase, { FirebaseContext } from '../components/Firebase';

const RegisterPage = () => (
    <FirebaseContext.Provider value={new Firebase()}>
        <Register />
    </FirebaseContext.Provider>

)

export default RegisterPage