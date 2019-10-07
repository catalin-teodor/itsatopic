import React, { useContext } from "react";
import Firebase from "./Firebase";

const FirebaseContext = React.createContext(null);

/**
 * @returns {Firebase}
 */
export const useFirebase = () => {
  return useContext(FirebaseContext);
};

export default FirebaseContext;
