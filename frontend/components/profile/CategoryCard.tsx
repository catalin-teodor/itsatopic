import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase/context";
import { useCategory } from "../../services/category-service";
import { useRouter } from "next/router";
import { makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import { Paper, Icon } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  titleText: {
    color: "#333333",
    position: "absolute",
    left: 10,
    right: 10,
    top: 5
  },
  wrapper: {
    position: "relative"
  },
  paper: {
    paddingTop: 40
  },
  overlay: {
    position: "absolute",
    left: 0,
    bottom: 0,
    top: 0,
    right: 0
  },
  checkIcon: {
    position: "absolute",
    margin: "auto",
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    display: "none",
    color: "white"
  },
  checkedOverlay: {
    backgroundColor: "rgba(0, 0, 0, 0.3)"
  },
  checkedTitleText: {
    color: "white"
  },
  checkedCheckIcon: {
    display: "block"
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

  const toggleCategory = useCallback(() => {
    const category = props.category;
    if (category.members && category.members[user.uid]) {
      return categoryService.unsubscribeFromCategory(props.category);
    }
    return categoryService.subscribeToCategory(props.category);
  }, [user, categoryService, props.category]);

  if (userIsLoading) {
    return <div>Loading</div>;
  }

  if (!user) {
    router.replace("/login");
    return <div>Loading...</div>;
  }

  let isFavorite = false;
  if (!userError) {
    isFavorite = props.category.members && props.category.members[user.uid];
  }

  let overlayClass = classes.overlay;
  let textClass = classes.titleText;
  let checkClass = classes.checkIcon;

  if (isFavorite) {
    overlayClass += ` ${classes.checkedOverlay}`;
    textClass += ` ${classes.checkedTitleText}`;
    checkClass += ` ${classes.checkedCheckIcon}`;
  }

  return (
    <div className={classes.wrapper} onClick={toggleCategory}>
      <Paper elevation={4} square className={classes.paper}>
        <Image publicId={props.category.photoId} width="250" height="250" />
      </Paper>
      <div className={overlayClass}></div>
      <Typography color="primary" className={textClass} variant="subtitle1">
        {props.category.name}
      </Typography>
      <Icon color="primary" fontSize="large" className={checkClass}>
        check
      </Icon>
    </div>
  );
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
