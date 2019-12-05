import {
  makeStyles,
  Container,
  Typography,
  Grid,
  LinearProgress
} from "@material-ui/core";
import { Image } from "cloudinary-react";
import { useDocument } from "react-firebase-hooks/firestore";
import { useFirebase } from "../Firebase";
import Collection from "../../Collection";
import { ReactElement, useEffect, useState } from "react";
import PickListitem from "../picks/PickListitem";
import { PickModel } from "../../models/pick";
import JoinPick from "./JoinPick";
import moment from "moment";

const useStyle = makeStyles({
  upperSide: {
    backgroundColor: "white",
    display: "flex",
    padding: 15
  },

  writingPadding: {
    paddingTop: 5,
    paddingBottom: 5
  },

  buttonMargin: {
    marginTop: 10,
    marginBottom: 10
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
  },
  lowerSideTitle: {
    margin: 10,
    textAlign: "center"
  }
});

interface ViewPickHeader {
  id: string;
  category: string;
}

const ViewPick: React.FunctionComponent<ViewPickHeader> = ({
  id,
  category
}) => {
  const firebase = useFirebase();
  const [pickDoc, loadingPick, errorPick] = useDocument(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Picks)
      .doc(id)
  );
  const classes = useStyle({});

  const [relatedPicks, setRelatedPicks] = useState<PickModel[]>();
  const [errorLoadingRelatedPicks, setErrorLoadingRelatedPicks] = useState(
    false
  );

  useEffect(() => {
    // Load related picks
    if (!pickDoc) {
      return;
    }

    const relatedPickIds = (pickDoc.data() as PickModel).relatedPicks || {};
    const pickPromises = Object.entries(relatedPickIds).map(pickEntry =>
      firebase.firestore
        .collection(Collection.Categories)
        .doc(pickEntry[1])
        .collection(Collection.Picks)
        .doc(pickEntry[0])
        .get()
    );
    Promise.all(pickPromises)
      .then(relatedPickDocs => {
        const picks = relatedPickDocs.map(doc => doc.data() as PickModel);
        setRelatedPicks(picks);
        setErrorLoadingRelatedPicks(false);
      })
      .catch(e => {
        setErrorLoadingRelatedPicks(true);
      });
  }, [pickDoc]);

  if (loadingPick) {
    return (
      <Container>
        <Typography variant="body1">Loading pick</Typography>
      </Container>
    );
  }

  if (errorPick) {
    return (
      <Container>
        <Typography variant="body1">Error loading pick</Typography>
      </Container>
    );
  }

  const pick = pickDoc.data() as PickModel;

  let lowerSideComponent: ReactElement;
  let relatedTitle = (
    <Typography variant="h6" className={classes.lowerSideTitle}>
      RELATED
    </Typography>
  );
  if (loadingPick || errorPick) {
    lowerSideComponent = <></>;
  } else if (!relatedPicks) {
    lowerSideComponent = (
      <div className={classes.lowerSide}>
        {relatedTitle}
        <Typography variant="body1">Loading related picks</Typography>
      </div>
    );
  } else if (errorLoadingRelatedPicks) {
    lowerSideComponent = (
      <div className={classes.lowerSide}>
        {relatedTitle}
        <Typography variant="body1">Error loading related picks</Typography>
      </div>
    );
  } else {
    const pickArray = relatedPicks.map(doc => (
      <Grid item key={doc.id}>
        <PickListitem pick={doc}></PickListitem>
      </Grid>
    ));
    lowerSideComponent = (
      <div className={classes.lowerSide}>
        {relatedTitle}
        <Container>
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
        <Container>
          <Grid container justify="space-around" alignItems="stretch">
            <Grid item>
              <Image publicId={pick.pictures[0]} height="300" width="300" />
            </Grid>
            <Grid item>
              <LinearProgress
                variant="determinate"
                value={
                  ((Object.keys(pick.joined || {}).length || 0) /
                    (pick.minimumInterested || 0)) *
                  100
                }
                color="primary"
              />
              <Typography variant="caption">
                {Object.keys(pick.joined || {}).length || 0}/
                {pick.minimumInterested || 0} people interested in this product
              </Typography>

              <div className={classes.writingPadding}>
                <Typography variant="subtitle1">
                  {pick.currency}
                  {pick.price}
                </Typography>
                <Typography variant="subtitle2">Recommended price</Typography>
              </div>

              {pick.endDate ? (
                <div className={classes.writingPadding}>
                  <Typography variant="subtitle1">
                    {moment(new Date()).diff(pick.endDate, "days")}
                  </Typography>
                  <Typography variant="subtitle2">days to go</Typography>
                </div>
              ) : (
                <></>
              )}

              {moment(pick.endDate).isBefore(new Date()) ? (
                <div className={classes.buttonMargin}>
                  <JoinPick category={category} id={id}></JoinPick>
                </div>
              ) : (
                <></>
              )}

              {/* TODO: Readd once we clarify the like concept */}
              {/* <Typography variant="subtitle1">17 people like this</Typography> */}
            </Grid>
          </Grid>
        </Container>
      </div>
      {lowerSideComponent}
    </div>
  );
};

export default ViewPick;
