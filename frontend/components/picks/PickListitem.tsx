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
      <div className="col-md-4">
        <div className="card flex-col m-b-3">
          <div className="card-img">
            <a href="#" className="media-photo media-cover media-mask">
              <div className="media-cover text-center">
                <div className="va-container va-container-v va-container-h">
                  <div className="va-middle">
                    <i className="fas fa-camera"></i>
                  </div>
                </div>
              </div>
            </a>
          </div>
          <div className="card-body">
            <h5 className="card-title">Card title</h5>
            <p className="card-text">
              Some quick example text to build on the card title and make up the
              bulk of the card's content.
            </p>
            <a href="#" className="btn btn-primary">
              See more
            </a>
          </div>
        </div>
      </div>
      {/* <Paper elevation={2} square className={classes.paper}>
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
      </Paper> */}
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
