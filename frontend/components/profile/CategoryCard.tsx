import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase/context";
import { useCategory } from "../../services/category-service";
import { useCollection } from "react-firebase-hooks/firestore";
import Link from "next/link";
interface CategoryCardProps {
  onClick?: () => any;
  category: any;
}

const CategoryCard = React.forwardRef<{}, CategoryCardProps>((props, ref) => {
  const firebase = useFirebase();
  const [user] = useAuthState(firebase.auth);

  /**
   * Unsubscribes the current user from the given category.
   *
   * @param {Firebase} firebase
   * @param {*} category
   *
   * @returns {Promise}
   */
  const unsubscribeFromCategory = (category: any): Promise<any> => {
    const currentUser = firebase.auth.currentUser;
    const updateDoc = {};
    updateDoc[`members.${currentUser.uid}`] = firebase.FieldValue.delete();
    return firebase.firestore
      .collection(Collection.Categories)
      .doc(category.id)
      .update(updateDoc);
  };

  /**
   * Subscribes the current user to the given category.
   *
   * @param {Firebase} firebase
   * @param {*} category
   *
   * @returns {Promise}
   */
  const subscribeToCategory = category => {
    console.log("asd");
    const currentUser = firebase.auth.currentUser;
    const updateDoc = {};
    updateDoc[`members.${currentUser.uid}`] = true;
    return firebase.firestore
      .collection(Collection.Categories)
      .doc(category.id)
      .update(updateDoc);
  };

  const toggleCategory = useCallback(
    category => {
      if (category.members && category.members[user.uid]) {
        return unsubscribeFromCategory(props.category);
      }
      return subscribeToCategory(props.category);
    },
    [user, unsubscribeFromCategory, subscribeToCategory]
  );

  const text =
    props.category.members && props.category.members[user.uid]
      ? "remove from favourites"
      : "add to favourites";

  let categoryCardStyle = {
    display: "inline-block",
    textAlign: "center" as "center",
    padding: "10px"
  };

  return (
    <div className="category-card" style={categoryCardStyle}>
      <Link href={"categories/" + props.category.id}>
        <Image publicId={props.category.coverId} width="240" height="190" />
      </Link>
      <Link href={"categories/" + props.category.id}>
        <p>{props.category.name}</p>
      </Link>
      <button onClick={() => toggleCategory(props.category)}>{text}</button>
    </div>
  );
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
