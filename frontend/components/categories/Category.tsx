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

enum CategoryPages {
  Picks,
  Topics,
  Polls,
  Members
}

interface CategoryProps {
  id?: string;
}

const Category: React.FunctionComponent<CategoryProps> = props => {
  const router = useRouter();
  const firebase = useFirebase();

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
      ></Image>
      <Image
        publicId={categoryDoc.data().photoId}
        height="128"
        width="128"
      ></Image>
      <h1>{categoryDoc.data().name}</h1>
      <em>{categoryDoc.data().tagLine}</em>
      <ul>
        <li onClick={() => selectCategory(CategoryPages.Picks)}>Picks</li>
        <li onClick={() => selectCategory(CategoryPages.Topics)}>Topics</li>
        <li onClick={() => selectCategory(CategoryPages.Polls)}>Polls</li>
        <li onClick={() => selectCategory(CategoryPages.Members)}>Members</li>
      </ul>

      <div id="currentTab">{widgetToUse}</div>
    </div>
  );
};

export default Category;
