import React, { useContext } from "react";
import Firebase from "./Firebase";

const FirebaseContext = React.createContext(null);

export const useFirebase = (): Firebase => {
  return useContext(FirebaseContext);
};

export default FirebaseContext;
