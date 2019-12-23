import { makeStyles, Container, Typography, Grid } from "@material-ui/core";
import { UserModel } from "../../models/user";
import { Image } from "cloudinary-react";
import { useUser } from "../../services/user-service";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useCollection } from "react-firebase-hooks/firestore";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { ReactElement, useEffect } from "react";
import PickListitem from "../picks/PickListitem";

const useStyle = makeStyles({
  upperSide: {
    backgroundColor: "white",
    display: "flex"
  },
  imageContainer: {
    marginTop: 20,
    marginBottom: 5,
    display: "flex"
  },
  image: {
    marginLeft: "auto",
    marginRight: "auto"
  },
  name: {
    textAlign: "center",
    marginLeft: "auto",
    marginRight: "auto"
  },
  upperGridNumber: {
    textAlign: "center"
  },
  upperGridDescription: {
    textAlign: "center"
  },
  upperGridContainer: {
    marginTop: 2,
    marginBottom: 5
  },
  // Finished upper side
  lowerSide: {},
  lowerFilterGridContainer: {
    margin: 2
  }
});

interface ViewProfileHeader {
  userId: string;
}

const ViewProfile: React.FunctionComponent<ViewProfileHeader> = ({
  userId
}) => {
  userId = userId || "FAKE_USER_ID";
  const firebase = useFirebase();
  const [user, loadingUser, errorUser] = useCurrentUser();
  const [picks, loadingPicks, errorPicks] = useCollection(
    firebase.firestore
      .collection(Collection.Categories)
      .doc("acoustics")
      .collection(Collection.Picks)
  );
  const classes = useStyle({});

  if (loadingUser) {
    return <Typography variant="body1">Loading user...</Typography>;
  }

  if (errorUser) {
    return <Typography variant="body1">Error loading user</Typography>;
  }

  let lowerSideComponent: ReactElement;
  if (loadingPicks) {
    lowerSideComponent = (
      <Typography variant="body1">Loading picks...</Typography>
    );
  } else if (errorPicks) {
    console.log(errorPicks);
    lowerSideComponent = (
      <Typography variant="body1">Error loading picks</Typography>
    );
  } else {
    const pickArray = picks.docs.map(doc => (
      <Grid item key={doc.id}>
        <PickListitem pick={doc.data() as any}></PickListitem>
      </Grid>
    ));
    lowerSideComponent = (
      <div className={classes.lowerSide}>
        <Container>
          <Grid
            container
            spacing={6}
            className={classes.lowerFilterGridContainer}
          >
            <Grid item>
              <Typography variant="h6" component="h3">
                1 Like(s)
              </Typography>
            </Grid>
            <Grid item>
              <Typography variant="h6" component="h3" color="textSecondary">
                1 Community
              </Typography>
            </Grid>
          </Grid>
          <Grid container spacing={10}>
            {pickArray}
          </Grid>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <div className={classes.upperSide}>
        <Container maxWidth="xs">
          <div className={classes.imageContainer}>
            <Image
              className={classes.image}
              publicId={user.photoId}
              width="80"
              height="80"
              crop="fit"
              gravity="faces"
              radius="max"
            />
          </div>
          <div className={classes.name}>
            <Typography variant="h6" component="h1">
              {user.username}
            </Typography>
          </div>
          {/* Description isn't really a thing yet  */}
          {/* <Typography variant="subtitle2" component="h2">{user.description}</Typography> */}
          <Grid
            alignItems="center"
            justify="center"
            className={classes.upperGridContainer}
            container
            spacing={5}
          >
            <Grid item>
              <Typography className={classes.upperGridNumber} variant="body1">
                1
              </Typography>
              <Typography
                className={classes.upperGridDescription}
                variant="body2"
              >
                Pick(s)
              </Typography>
            </Grid>
            <Grid item>
              <Typography className={classes.upperGridNumber} variant="body1">
                0
              </Typography>
              <Typography
                className={classes.upperGridDescription}
                variant="body2"
              >
                Followers
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </div>
      {lowerSideComponent}
    </div>
  );
};

export default ViewProfile;
