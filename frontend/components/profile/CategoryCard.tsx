import React from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase/context";

interface CategoryCardProps {
  onClick?: () => any;
  category: any;
}

const CategoryCard = React.forwardRef<{}, CategoryCardProps>((props, ref) => {
  const firebase = useFirebase();
  const [user] = useAuthState(firebase.auth);

  const borderColor =
    props.category.members && props.category.members[user.uid]
      ? "blue"
      : "none";

  return (
    <button onClick={props.onClick}>
      <style jsx>{`
        border-color: ${borderColor};
      `}</style>

      <div className="category-card">
        <Image publicId={props.category.coverId} width="240" height="190" />
        <p>{props.category.name}</p>
      </div>
    </button>
  );
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
