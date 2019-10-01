import React, { useContext, useEffect } from "react";
import Firebase, { FirebaseContext } from "../Firebase";
import { useRouter } from "next/router";
import PropTypes from "prop-types";

const VerifyEmail = ({ code }) => {
  const router = useRouter();

  /**
   * @type Firebase
   */
  const firebase = useContext(FirebaseContext);

  useEffect(() => {
    if (!code) {
      router.replace("/login");
    }

    firebase.auth
      .applyActionCode(code)
      .then(() => {
        router.replace("/");
      })
      .catch(e => {
        alert(
          "The validation code is invalid. Please try resending the confirmation email."
        );
        router.replace("/");
      });
  }, [router, code, firebase.auth]);

  return (
    <div>
      <p>Confirming e-mail...</p>
    </div>
  );
};

VerifyEmail.propTypes = {
  code: PropTypes.string
};

export default VerifyEmail;
