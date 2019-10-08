import React, { useState } from "react";
import { Image } from "cloudinary-react";
import { useFirebase } from "../Firebase";
import { useDocument } from "react-firebase-hooks/firestore";
import { useRouter } from "next/router";
import Collection from "../../Collection";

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

  const [categoryDoc, categoryIsLoading, categoryError] = useDocument(
    firebase.firestore.collection(Collection.Categories).doc(id.toLowerCase())
  );

  if (categoryIsLoading) {
    return <div>Loading...</div>;
  }

  if (categoryError) {
    return <div>Error...</div>;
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
        <li>Picks</li>
        <li>Topics</li>
        <li>Polls</li>
        <li>Members</li>
      </ul>
    </div>
  );
};

export default Category;
