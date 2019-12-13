import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import Link from "next/link";
import { Paper, Typography, Divider } from "@material-ui/core";
import { makeStyles } from "@material-ui/styles";
import { fontSize } from "@material-ui/system";
import { TopicModel } from "../../models/topic";

interface TopicListitemHeader {
  topic: TopicModel;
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
  paper: {
    position: "relative"
  }
}));

const TopicListitem: React.FunctionComponent<TopicListitemHeader> = ({
  topic
}) => {
  const classes = useStyles({});
  return (
    <Link href={`/communities/${topic.categoryId}/topics/${topic.id}`}>
      <Paper elevation={2} square className={classes.paper}>
        <Image publicId={topic.pictures[0]} height="300" width="300" />
        <div className={classes.textPadding}>
          <Typography variant="subtitle2">{topic.name}</Typography>
          <Typography variant="caption">by Panasonic</Typography>
          <Divider className={classes.dividerInset} variant="inset"></Divider>
          <Typography variant="body2">17 likes</Typography>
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

export default TopicListitem;
