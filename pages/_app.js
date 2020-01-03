import React from "react";
import App from "next/app";
import Head from "next/head";
import CssBaseline from "@material-ui/core/CssBaseline";
import { CloudinaryContext } from "cloudinary-react";
import Firebase, { FirebaseContext } from "../components/Firebase";
import Header from "../components/misc/Header";
import Footer from "../components/misc/Footer";
import theme from "../utils/theme";
import { ThemeProvider } from "@material-ui/core/styles";

import "../sass/app.scss";
import { UserProvider } from "../services/user-service";
import { NotificationProvider } from "../services/notification-service";

class MyApp extends App {
  // Only uncomment this method if you have blocking data requirements for
  // every single page in your application. This disables the ability to
  // perform automatic static optimization, causing every page in your app to
  // be server-side rendered.
  //
  // static async getInitialProps(appContext) {
  //   // calls page's `getInitialProps` and fills `appProps.pageProps`
  //   const appProps = await App.getInitialProps(appContext);
  //
  //   return { ...appProps }
  // }

  componentDidMount() {
    // Remove the server-side injected CSS.
    const jssStyles = document.querySelector("#jss-server-side");
    if (jssStyles) {
      jssStyles.parentElement.removeChild(jssStyles);
    }
  }

  render() {
    const { Component, pageProps } = this.props;
    return (
      <>
        <Head>
          <title>It&apos;s a Topic</title>
        </Head>
        <FirebaseContext.Provider value={new Firebase()}>
          <ThemeProvider theme={theme}>
            <CloudinaryContext cloudName={process.env.cloudinaryCloudName}>
              <CssBaseline />
              <UserProvider>
                <NotificationProvider>
                  <Header></Header>
                </NotificationProvider>
              </UserProvider>
              <Component {...pageProps} />
              <footer>
                <Footer />
              </footer>
            </CloudinaryContext>
          </ThemeProvider>
        </FirebaseContext.Provider>
      </>
    );
  }
}

export default MyApp;
