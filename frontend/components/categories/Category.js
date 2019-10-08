import React from "react";
import { Image } from "cloudinary-react";
import { useFirebase } from "../Firebase";
import { useDocument } from "react-firebase-hooks/firestore";
import { useRouter } from "next/router";
import Collection from "../../Collection";

const CategoryPage = props => {
  const router = useRouter();
  const firebase = useFirebase();

  const [id, setId] = useState(router.query);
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
    return <viv>Error...</viv>;
  }
};

export default CategoryPage;
