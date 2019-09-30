import Firebase, { FirebaseContext } from "../components/Firebase";
import ResetPassword from "../components/login/ResetPassword";

const EmailActionPage = ({ code, mode }) => (
    <FirebaseContext.Provider value={new Firebase()}>
        <ResetPassword code={code}></ResetPassword>
    </FirebaseContext.Provider>
)

EmailActionPage.getInitialProps = async ({ query }) => {
    console.log(query);
    return { code: query.oobCode, mode: query.mode }
}

export default EmailActionPage