import React, { useCallback } from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase/context";
import Link from "next/link";
import { useCategory } from "../../services/category-service";
interface CategoryCardProps {
  onClick?: () => any;
  category: any;
}

const CategoryCard = React.forwardRef<{}, CategoryCardProps>((props, ref) => {
  const firebase = useFirebase();
  const categoryService = useCategory();

  const [user, userIsLoading, userError] = useAuthState(firebase.auth);

  if (userIsLoading) {
    return <div>Loading</div>;
  }

  const toggleCategory = useCallback(
    category => {
      if (category.members && category.members[user.uid]) {
        return categoryService.unsubscribeFromCategory(props.category);
      }
      return categoryService.subscribeToCategory(props.category);
    },
    [user, categoryService, props.category]
  );

  let addToFavoritesElement: React.ReactElement;
  if (!userError) {
    const text =
      props.category.members && props.category.members[user.uid]
        ? "remove from favourites"
        : "add to favourites";
    addToFavoritesElement = (
      <button onClick={() => toggleCategory(props.category)}>{text}</button>
    );
  } else {
    addToFavoritesElement = <div></div>;
  }

  let categoryCardStyle: React.CSSProperties = {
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
      {addToFavoritesElement}
    </div>
  );
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
