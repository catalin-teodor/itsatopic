import React, { useState, useContext, useEffect } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useRouter } from "next/router";
import PropTypes from "prop-types";

const ResetPassword = ({ code }) => {
  const router = useRouter();
  const [password, setPassword] = useState("");

  /**
   * @type Firebase
   */
  const firebase = useContext(FirebaseContext);

  useEffect(() => {
    // Check for a valid password reset code in the url
    if (!code) {
      router.replace("/login");
    } else {
      firebase.auth.verifyPasswordResetCode(code).catch(e => {
        router.replace("/login");
      });
    }
  }, [code, firebase.auth, router]);

  const resetPassword = async () => {
    try {
      await firebase.auth.confirmPasswordReset(code, password);
      router.replace("/login");
    } catch (e) {
      console.error(e);
      alert(e);
    }
  };

  return (
    <div>
      <input
        type="password"
        placeholder="New password"
        onChange={event => setPassword(event.target.value)}
      />
      <button type="button" onClick={resetPassword}>
        Reset password
      </button>
    </div>
  );
};

ResetPassword.propTypes = {
  code: PropTypes.string
};

export default ResetPassword;
