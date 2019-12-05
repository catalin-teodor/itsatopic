import React from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import CategoryCard from "../profile/CategoryCard";
import Link from "next/link";
import Container from "@material-ui/core/Container";
import Typography from "@material-ui/core/Typography";
import Grid from "@material-ui/core/Grid";
import { makeStyles } from "@material-ui/core/styles";
import ItsaTopicButton from "../misc/ItsaTopicButton";

const useStyles = makeStyles(theme => ({
  root: {
    flexGrow: 1
  },
  paper: {
    height: 140,
    width: 100
  },
  control: {
    padding: theme.spacing(2)
  },
  headerContainer: {
    marginTop: 10,
    marginBottom: 10
  },
  headerCenter: {
    textAlign: "center"
  },
  continueButton: {
    display: "flex",
    marginTop: 10
  },
  continueButtonContent: {
    marginLeft: "auto",
    marginRight: "auto"
  }
}));

const Categories = () => {
  const firebase = useFirebase();
  const classes = useStyles({});

  const [snapshot, loading, error] = useCollection(
    firebase.firestore.collection(Collection.Categories)
  );

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error...</div>;
  }

  const categoryWidgets = snapshot.docs.map(category => (
    <Grid item key={category.id}>
      <CategoryCard category={category.data()}></CategoryCard>
    </Grid>
  ));

  return (
    <Container>
      <Grid container className={classes.root} spacing={5} justify="center">
        <Grid item xs={12}>
          <Container maxWidth="xs" className={classes.headerContainer}>
            <Typography
              className={classes.headerCenter}
              variant="subtitle1"
              component="h1"
            >
              What are you into?
            </Typography>
            <Typography
              className={classes.headerCenter}
              variant="h6"
              component="h2"
            >
              Select a few topics that interest you and we&apos;ll build you a
              custom feed.
            </Typography>
            <div className={classes.continueButton}>
              <Link href="/">
                <div className={classes.continueButtonContent}>
                  <ItsaTopicButton>Continue</ItsaTopicButton>
                </div>
              </Link>
            </div>
          </Container>
        </Grid>
        {categoryWidgets}
      </Grid>
    </Container>
  );
};

export default Categories;
