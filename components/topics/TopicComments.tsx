import React, { useState, useCallback, ReactElement } from "react";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import { CommentModel } from "../../models/comment";
import { Typography } from "@material-ui/core";
import TopicCommentSearchBox from "./comments/TopicCommentSearchBox";
import { InstantSearch, Configure } from "react-instantsearch-dom";
import algoliasearch from "algoliasearch";
import TopicCommentsStateResults from "./comments/TopicCommentsStateResults";

interface TopicCommentsHeader {
  topicId: string;
  category: string;
}

enum CommentSortOptions {
  DateCreated,
  Popularity
}

const TopicComments: React.FunctionComponent<TopicCommentsHeader> = ({
  topicId,
  category
}) => {
  const firebase = useFirebase();

  const [selectedToggle, setSelectedToggle] = useState(
    CommentSortOptions.DateCreated
  );
  const [commentsQuery, setCommentsQuery] = useState(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Topics)
      .doc(topicId)
      .collection(Collection.Comments)
      .orderBy("createDate", "desc")
  );

  const toggleSortOption = useCallback(
    (option: CommentSortOptions) => {
      setSelectedToggle(option);
      const commentRef = firebase.firestore
        .collection(Collection.Categories)
        .doc(category)
        .collection(Collection.Topics)
        .doc(topicId)
        .collection(Collection.Comments);

      switch (option) {
        case CommentSortOptions.DateCreated:
          setCommentsQuery(commentRef.orderBy("createDate", "desc"));
          break;
        case CommentSortOptions.Popularity:
          setCommentsQuery(commentRef.orderBy("likeCount", "desc"));
      }
    },
    [setCommentsQuery, setSelectedToggle]
  );

  const [comments, loadingComments, errorComments] = useCollection(
    commentsQuery
  );

  let commentsElement: ReactElement;
  if (loadingComments || !comments) {
    commentsElement = (
      <Typography variant="subtitle1">Loading comments...</Typography>
    );
  } else if (errorComments) {
    commentsElement = (
      <Typography variant="subtitle1">Error loading comments</Typography>
    );
  } else {
    const searchClient = algoliasearch(
      process.env.algoliaAppId,
      process.env.algoliaApiKey
    );

    commentsElement = (
      <div className="container">
        <InstantSearch
          indexName={process.env.algoliaCommentIndex}
          searchClient={searchClient}
          stalledSearchDelay={200}
        >
          <Configure filters={`topicId:${topicId}`} />
          <div className="row">
            <div className="text-center">
              <h3>See what our community has to say</h3>
            </div>
          </div>
          <div className="topic-comment-filters">
            <div style={{ paddingBottom: 20 }}>
              <div className="col-md-6 col-sm-12">
                <div style={{ marginBottom: 10 }}>
                  <TopicCommentSearchBox />
                </div>
              </div>
              <div className="col-md-6 col-sm-12 d-flex align-items-center row-reverse">
                <div
                  className="btn-group"
                  role="group"
                  aria-label="Sort by"
                  style={{ marginBottom: 10 }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      toggleSortOption(CommentSortOptions.DateCreated)
                    }
                    className={`btn btn-default ${
                      selectedToggle === CommentSortOptions.DateCreated
                        ? "active"
                        : ""
                    }`}
                  >
                    Date created
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleSortOption(CommentSortOptions.Popularity)
                    }
                    className={`btn btn-default ${
                      selectedToggle === CommentSortOptions.Popularity
                        ? "active"
                        : ""
                    }`}
                  >
                    Popularity
                  </button>
                </div>
                <span className="sort-by">Sort by: </span>
              </div>
            </div>
          </div>

          <TopicCommentsStateResults
            nonSearchItems={comments.docs.map(d => d.data() as CommentModel)}
            topicId={topicId}
            category={category}
          />
        </InstantSearch>
      </div>
    );
  }

  return commentsElement;
};

export default TopicComments;
