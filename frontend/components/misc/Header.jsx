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
import SearchInput from "../misc/SearchInput";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import Avatar from "@material-ui/core/Avatar";
import { Image } from "cloudinary-react";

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
              <Button
                color="primary"
                l
                className={classes.button}
                startIcon={<HomeIcon />}
              >
                Home
              </Button>
              <Button
                color="primary"
                className={classes.button}
                startIcon={<ExploreIcon />}
              >
                Categories
              </Button>
              <Button
                color="primary"
                className={classes.button}
                startIcon={<HomeIcon />}
              >
                Picks
              </Button>
            </Grid>
            <Grid item xs={2}>
              <Typography variant="h6" align="center" className={classes.title}>
                IT'S A TOPIC
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <SearchInput></SearchInput>
            </Grid>
            <Grid item xs={2}>
              {currentUser !== null && currentUser !== undefined ? (
                <Avatar className={classes.avatar}>
                  <Image
                    publicId={currentUser.photoId}
                    width="40"
                    height="40"
                  />
                </Avatar>
              ) : (
                <Button color="primary" className={classes.button}>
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
