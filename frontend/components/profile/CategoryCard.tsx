import React, { useCallback, ReactElement } from "react";
import { Image } from "cloudinary-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useFirebase } from "../Firebase/context";
import { useCategory } from "../../services/category-service";
import { useRouter } from "next/router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";

interface CategoryCardProps {
  onClick?: () => any;
  isEditing: boolean;
  category: any;
}

const CategoryCard = React.forwardRef<{}, CategoryCardProps>((props, ref) => {
  const firebase = useFirebase();
  const router = useRouter();
  const categoryService = useCategory();
  const [user, userIsLoading, userError] = useAuthState(firebase.auth);

  const toggleCategory = useCallback(() => {
    const category = props.category;
    if (category.members && category.members[user.uid]) {
      return categoryService.unsubscribeFromCategory(props.category);
    }
    return categoryService.subscribeToCategory(props.category);
  }, [user, categoryService, props.category]);

  if (userIsLoading) {
    return <div>Loading</div>;
  }

  if (!user) {
    router.replace("/login");
    return <div>Loading...</div>;
  }

  let isFavorite = false;
  if (!userError) {
    isFavorite = props.category.members && props.category.members[user.uid];
  }

  let overlayClass = "overlay";
  let checkClass = "check-icon";

  if (isFavorite) {
    overlayClass += ` checked-overlay`;
    checkClass += ` checked-check-icon`;
  }

  let returnElement: ReactElement;
  if (props.isEditing) {
    returnElement = (
      <div className="col-md-4 col-sm-6">
        <div className="card category-card" onClick={toggleCategory}>
          <div className="card-header">
            <h3 className="topic-details-name">{props.category.name}</h3>
          </div>
          <div className="card-img">
            <Image
              publicId={props.category.photoId}
              className="media-photo media-cover"
              width="300"
              height="300"
              crop="fill"
            />
          </div>
          <div className="card-body"></div>
          <div className={overlayClass}></div>
          <FontAwesomeIcon icon={faCheck} size="4x" className={checkClass} />
        </div>
      </div>
    );
  } else {
    returnElement = (
      <Link href={`/communities/${props.category.id}`}>
        <div className="col-md-4 col-sm-6">
          <div className="card category-card">
            <div className="card-header">
              <h3 className="topic-details-name">{props.category.name}</h3>
            </div>
            <div className="card-img">
              <Image
                publicId={props.category.photoId}
                className="media-photo media-cover"
                width="300"
                height="300"
                crop="fill"
              />
            </div>
            <div className="card-body"></div>
          </div>
        </div>
      </Link>
    );
  }

  return returnElement;
});
CategoryCard.displayName = "Category Card";

export default CategoryCard;
