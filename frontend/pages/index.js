import React from "react";
import Link from "next/link";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Header from "../components/misc/Header";
import theme from "../utils/theme";
import Home from "../components/misc/Home";
import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles(theme => ({
  root: {
    flexGrow: 1
  },
  button: {
    marginRight: theme.spacing(2)
  },
  title: {
    flexGrow: 1
  }
}));

const ProvidedHome = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <Home />
  </FirebaseContext.Provider>
);

export default ProvidedHome;
