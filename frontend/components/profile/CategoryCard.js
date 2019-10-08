import React from "react";
import { Image } from "cloudinary-react";
import PropTypes from "prop-types";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase/context";

export const CategoryCard = props => {
  const firebase = useFirebase();
  const [user] = useAuthState(firebase.auth);

  return (
    <button onClick={props.onClick}>
      <style jsx>{`
        border-color: ${props.category.members &&
        props.category.members[user.uid]
          ? "blue"
          : "none"};
      `}</style>

      <div className="category-card">
        <Image publicId={props.category.coverId} width="240" height="190" />
        <p>{props.category.name}</p>
      </div>
    </button>
  );
};

CategoryCard.propTypes = {
  category: PropTypes.object,
  onClick: PropTypes.func
};

export default CategoryCard;
