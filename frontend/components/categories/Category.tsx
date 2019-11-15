import React, { useState, ReactElement, useCallback } from "react";
import { Image } from "cloudinary-react";
import { useFirebase } from "../Firebase";
import { useDocument } from "react-firebase-hooks/firestore";
import { useRouter } from "next/router";
import Collection from "../../Collection";
import CommunityPicks from "../picks/CommunityPicks";
import CommunityPolls from "../polls/CommunityPolls";
import CommunityTopics from "../topics/CommunityTopics";
import CommunityMembers from "./Members";
import Avatar from "@material-ui/core/Avatar";
import Typography from "@material-ui/core/Typography";
import Container from "@material-ui/core/Container";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";

import { makeStyles } from "@material-ui/core/styles";

enum CategoryPages {
  Picks,
  Topics,
  Polls,
  Members
}

function TabPanel(props) {
  const { id, value, index, ...other } = props;
  switch (value) {
    case CategoryPages.Picks:
      return <CommunityPicks category={id}></CommunityPicks>;
    case CategoryPages.Polls:
      return <CommunityPolls category={id}></CommunityPolls>;

    case CategoryPages.Topics:
      return <CommunityTopics category={id}></CommunityTopics>;
    case CategoryPages.Members:
      return <CommunityMembers category={id}></CommunityMembers>;
  }
  return <CommunityPicks category={id}></CommunityPicks>;
}

const useStyles = makeStyles({
  bigAvatar: {
    margin: "0 auto",
    marginTop: -128,
    width: 256,
    height: 256
  },
  container: {
    marginTop: 0,
    textAlign: "center"
  }
});

interface CategoryProps {
  id?: string;
}

const Category: React.FunctionComponent<CategoryProps> = props => {
  const router = useRouter();
  const firebase = useFirebase();
  const classes = useStyles({});
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const [id, setId] = useState<string>(router.query.id as string);
  if (!id) {
    setId("acoustics");
  }

  const [currentPage, setCurrentPage] = useState<CategoryPages>(
    CategoryPages.Picks
  );

  const [categoryDoc, categoryIsLoading, categoryError] = useDocument(
    firebase.firestore.collection(Collection.Categories).doc(id.toLowerCase())
  );

  const selectCategory = useCallback(
    (category: CategoryPages) => {
      setCurrentPage(category);
    },
    [setCurrentPage]
  );

  if (categoryIsLoading) {
    return <div>Loading...</div>;
  }

  if (categoryError) {
    return <div>Error...</div>;
  }

  let widgetToUse: ReactElement;

  switch (currentPage) {
    case CategoryPages.Picks:
      widgetToUse = <CommunityPicks category={id}></CommunityPicks>;
      break;
    case CategoryPages.Polls:
      widgetToUse = <CommunityPolls category={id}></CommunityPolls>;
      break;
    case CategoryPages.Topics:
      widgetToUse = <CommunityTopics category={id}></CommunityTopics>;
      break;
    case CategoryPages.Members:
      widgetToUse = <CommunityMembers category={id}></CommunityMembers>;
      break;
  }

  return (
    <div>
      <Image
        publicId={categoryDoc.data().coverId}
        height="512"
        width="1920"
        crop="fill"
        gravity="center"
      ></Image>
      <Avatar className={classes.bigAvatar}>
        <Image
          publicId={categoryDoc.data().photoId}
          height="256"
          width="256"
        ></Image>
      </Avatar>
      <Container>
        <Typography variant="h3" align="center" component="h1">
          {categoryDoc.data().name}
        </Typography>
        <Typography variant="h6" align="center" component="h2">
          {categoryDoc.data().tagLine}
        </Typography>
        <Tabs
          value={value}
          onChange={handleChange}
          indicatorColor="primary"
          textColor="primary"
          centered
        >
          <Tab label="Picks" />
          <Tab label="Topics" />
          <Tab label="Polls" />
          <Tab label="Members" />
        </Tabs>
        <TabPanel id={id} value={value}></TabPanel>
      </Container>
    </div>
  );
};

export default Category;
