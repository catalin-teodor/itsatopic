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
    <Grid item md={4} sm={6} xs={12}>
      <CategoryCard key={category.id} category={category.data()}></CategoryCard>
    </Grid>
  ));

  return (
    <Container>
      <Grid container className={classes.root} spacing={2}>
        <Grid item xs={12}>
          <Typography variant="h1">Choose your community</Typography>
        </Grid>
        {categoryWidgets}
      </Grid>
    </Container>
  );
};

export default Categories;
