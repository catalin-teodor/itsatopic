import React from 'react';
import Login from '../components/login/Login'
import Firebase, { FirebaseContext } from '../components/Firebase';

const LoginPage = () => (
    <FirebaseContext.Provider value={new Firebase()}>
        <Login />
    </FirebaseContext.Provider>

)

export default LoginPage