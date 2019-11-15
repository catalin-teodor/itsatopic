import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase/context";
import Link from "next/link";
import { useCategory } from "../../services/category-service";
import { useRouter } from "next/router";
import { makeStyles } from "@material-ui/core/styles";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import CardMedia from "@material-ui/core/CardMedia";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import CardActionArea from "@material-ui/core/CardActionArea";
import CardActions from "@material-ui/core/CardActions";

const useStyles = makeStyles(theme => ({
  card: {
    display: "inline-block",
    width: "100%"
  },
  media: {
    height: 200
  }
}));

interface CategoryCardProps {
  onClick?: () => any;
  category: any;
}

const CategoryCard = React.forwardRef<{}, CategoryCardProps>((props, ref) => {
  const firebase = useFirebase();
  const router = useRouter();
  const categoryService = useCategory();
  const classes = useStyles({});
  const [user, userIsLoading, userError] = useAuthState(firebase.auth);

  const toggleCategory = useCallback(
    category => {
      if (category.members && category.members[user.uid]) {
        return categoryService.unsubscribeFromCategory(props.category);
      }
      return categoryService.subscribeToCategory(props.category);
    },
    [user, categoryService, props.category]
  );

  if (userIsLoading) {
    return <div>Loading</div>;
  }

  if (!user) {
    router.replace("/login");
    return <div>Loading...</div>;
  }

  let addToFavoritesElement: React.ReactElement;
  if (!userError) {
    const text =
      props.category.members && props.category.members[user.uid]
        ? "remove from favourites"
        : "add to favourites";
    addToFavoritesElement = (
      <Button color="primary" onClick={() => toggleCategory(props.category)}>
        {text}
      </Button>
    );
  } else {
    addToFavoritesElement = <div></div>;
  }

  let categoryCardStyle: React.CSSProperties = {
    display: "inline-block",
    textAlign: "center" as "center",
    padding: "10px"
  };

  return (
    <Card className={classes.card}>
      <Link href={"categories/" + props.category.id}>
        <CardActionArea>
          <CardMedia className={classes.media}>
            <Image
              publicId={props.category.coverId}
              width="450"
              height="200"
              crop="fill"
            />
          </CardMedia>
          <CardContent>
            <Typography gutterBottom variant="h5" component="h2">
              {props.category.name}
            </Typography>
            <Typography variant="body2" color="textSecondary" component="p">
              {props.category.tagLine}
            </Typography>
          </CardContent>
        </CardActionArea>
      </Link>
      <CardActions>{addToFavoritesElement}</CardActions>
    </Card>
  );
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
