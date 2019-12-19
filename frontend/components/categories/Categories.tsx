import React, { useState, useCallback } from "react";
import { useFirebase } from "../Firebase";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import CategoryCard from "../profile/CategoryCard";
import Link from "next/link";

interface CategoriesHeader {
  startEdit?: boolean;
}

const Categories: React.FunctionComponent<CategoriesHeader> = ({
  startEdit
}) => {
  const firebase = useFirebase();
  const [isEditing, setIsEditing] = useState(startEdit || false);

  const [snapshot, loading, error] = useCollection(
    firebase.firestore.collection(Collection.Categories)
  );

  const startEditingCommunities = useCallback(() => {
    setIsEditing(true);
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error...</div>;
  }

  const categoryWidgets = snapshot.docs.map(category => (
    <CategoryCard
      isEditing={isEditing}
      key={category.id}
      category={category.data()}
    ></CategoryCard>
  ));

  return (
    <div>
      <div className="category-section section section-primary m-b-4">
        <div className="container">
          <div className="row">
            <div className="col-md-8 col-md-offset-2 text-center">
              <h1 className="text-contrast">What are you into?</h1>
              <h2 className="h3 text-contrast">
                Select a few topics that interest you and we&apos;ll build you a
                custom feed.
              </h2>
              {isEditing ? (
                <Link href="/">
                  <a className="btn btn-outline-inverted btn-md">Done</a>
                </Link>
              ) : (
                <>
                  <button
                    onClick={startEditingCommunities}
                    className="btn btn-outline-inverted btn-md"
                  >
                    Edit
                  </button>
                  <Link href="/">
                    <a className="btn btn-outline-inverted btn-md">Continue</a>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="topic-view">
          <div className="row">{categoryWidgets}</div>
        </div>
      </div>

      <div className="loader">
        <i className="fal fa-circle-notch fa-3x fa-spin"></i>
      </div>
    </div>
  );
};

export default Categories;
