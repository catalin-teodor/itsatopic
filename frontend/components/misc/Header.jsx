import React from "react";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import HomeIcon from "@material-ui/icons/Home";
import Container from "@material-ui/core/Container";
import Grid from "@material-ui/core/Grid";
import ExploreIcon from "@material-ui/icons/Explore";
import { makeStyles } from "@material-ui/core/styles";
import Search from "../Search";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import Avatar from "@material-ui/core/Avatar";
import { Image } from "cloudinary-react";
import Link from "next/link";

const useStyles = makeStyles(theme => ({
  root: {
    flexGrow: 1
  },
  button: {
    marginRight: theme.spacing(2)
  },
  title: {
    flexGrow: 1
  },
  menuButton: {
    color: theme.palette.secondary.main,
    marginRight: theme.spacing(2),
    "&:hover": {
      background: "#fff",
      color: theme.palette.primary.main
    }
  }
  // avatar: {
  //   margin: theme.spacing(0.1)
  // }
}));

const Header = () => {
  const classes = useStyles();
  const [currentUser, loadingCurrentUser] = useCurrentUser();

  console.log(currentUser);

  return (
    <AppBar position="static" elevation={0} color="white">
      <Container maxWidth="lg">
        <Toolbar>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={5}>
              <Link href="/">
                <Button className={classes.menuButton} startIcon={<HomeIcon />}>
                  Home
                </Button>
              </Link>
              <Link href="/categories">
                <Button
                  className={classes.menuButton}
                  startIcon={<ExploreIcon />}
                >
                  Categories
                </Button>
              </Link>
              <Link href="/profile">
                <Button className={classes.menuButton} startIcon={<HomeIcon />}>
                  Picks
                </Button>
              </Link>
            </Grid>
            <Grid item xs={2}>
              <Image publicId={"topic_2_q4ehqt"} />
            </Grid>
            <Grid item xs={3}>
              <Search></Search>
            </Grid>
            <Grid item xs={2}>
              {currentUser !== null && currentUser !== undefined ? (
                <Link href="/profile">
                  <Avatar className={classes.avatar}>
                    <Image
                      publicId={currentUser.photoId}
                      width="40"
                      height="40"
                    />
                  </Avatar>
                </Link>
              ) : (
                <Button
                  color="primary"
                  variant="contained"
                  className={classes.button}
                  elevation={0}
                >
                  Login
                </Button>
              )}
            </Grid>
          </Grid>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
