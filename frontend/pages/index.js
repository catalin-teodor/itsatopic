import React from "react";
import Link from "next/link";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Header from "../components/misc/Header";

import theme from "../utils/theme";

import {
  createMuiTheme,
  makeStyles,
  ThemeProvider
} from "@material-ui/core/styles";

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

const Home = () => {
  const classes = useStyles();

  return (
    <div>
      <FirebaseContext.Consumer>
        {firebase => {
          return (
            <div className={classes.root}>
              <Header></Header>
            </div>
          );
        }}
      </FirebaseContext.Consumer>
    </div>
  );
};

const ProvidedHome = () => (
  <FirebaseContext.Provider value={new Firebase()}>
    <ThemeProvider theme={theme}>
      <Home />
    </ThemeProvider>
  </FirebaseContext.Provider>
);

export default ProvidedHome;
