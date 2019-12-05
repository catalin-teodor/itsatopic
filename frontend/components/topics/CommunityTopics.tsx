import React from "react";
import { makeStyles } from "@material-ui/core";
import { TopicProvider } from "../../services/topic-service";
import TopicList from "./TopicList";

interface CommunityTopicsProps {
  category: string;
}

const useStyles = makeStyles(theme => ({
  newTopicButton: {
    margin: theme.spacing(2)
  }
}));

const CommunityTopics: React.FunctionComponent<CommunityTopicsProps> = props => {
  const classes = useStyles({});

  return (
    <TopicProvider>
      {/* <div className={classes.newTopicButton}>
        <NewTopic category={props.category} />
      </div> */}
      <TopicList category={props.category} />
    </TopicProvider>
  );
};

export default CommunityTopics;
