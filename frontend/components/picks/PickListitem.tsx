import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import { PickModel } from "../../models/pick";
import Link from "next/link";
import { Paper, Typography, Divider } from "@material-ui/core";
import { makeStyles } from "@material-ui/styles";
import { fontSize } from "@material-ui/system";

interface PickListitemHeader {
  pick: PickModel;
  category?: string;
}

const useStyles = makeStyles(theme => ({
  textPadding: {
    padding: 12
  },
  dividerInset: {
    marginTop: 2,
    marginBottom: 2
  },
  priceSquare: {
    position: "absolute",
    top: 0,
    right: 0,
    height: 50,
    width: 100,
    backgroundColor: "black",
    color: "white",
    display: "flex"
  },
  priceText: {
    textAlign: "center",
    margin: "auto"
    // fontSize: 16
  },
  paper: {
    position: "relative"
  }
}));

const PickListitem: React.FunctionComponent<PickListitemHeader> = ({
  pick
}) => {
  const classes = useStyles({});
  return (
    <Link href={`/categories/${pick.category}/picks/${pick.id}`}>
      <Paper elevation={2} square className={classes.paper}>
        <Image publicId={pick.pictures[0]} height="300" width="300" />
        <div className={classes.textPadding}>
          <Typography variant="subtitle2">{pick.name}</Typography>
          <Typography variant="caption">by Panasonic</Typography>
          <Divider className={classes.dividerInset} variant="inset"></Divider>
          <Typography variant="body2">17 likes</Typography>
        </div>
        <div className={classes.priceSquare}>
          <Typography variant="subtitle2" className={classes.priceText}>
            {pick.currency}
            {pick.price}
          </Typography>
        </div>
      </Paper>
    </Link>
  );
  // return (
  //   <Link href={`/categories/${props.pick.category}/picks/${props.pick.id}`}>
  //     <li>
  //       <strong>{props.pick.name}</strong>
  //       <span>{props.pick.published ? "" : " - Unpublished"}</span>
  //     </li>
  //   </Link>
  // );
};

export default PickListitem;
