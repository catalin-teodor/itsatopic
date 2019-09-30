import Firebase, { FirebaseContext } from "../components/Firebase";
import ResetPassword from "../components/login/ResetPassword";
import VerifyEmail from "../components/login/VerifyEmail";
import { useRouter } from 'next/router';
import React, { useEffect } from 'react'

const EmailActionPage = ({ code, mode }) => {

    const router = useRouter()

    useEffect(() => {
        if (!mode) {
            router.replace('/login')
        }
    }, [])

    let component;
    if (mode === "resetPassword") {
        component = <ResetPassword code={code}></ResetPassword>
    } else if (mode === "verifyEmail") {
        component = <VerifyEmail code={code}></VerifyEmail>
    } else {
        component = <div></div>
    }
    return <FirebaseContext.Provider value={new Firebase()}>
        {component}
    </FirebaseContext.Provider>
}

EmailActionPage.getInitialProps = async ({ query }) => {
    return { code: query.oobCode, mode: query.mode }
}

export default EmailActionPage