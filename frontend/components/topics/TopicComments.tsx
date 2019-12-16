import React, { useState, ReactElement } from "react";
import { useCollection } from "react-firebase-hooks/firestore";
import Collection from "../../Collection";
import { useFirebase } from "../Firebase";
import { CommentModel } from "../../models/comment";
import { Typography, Input, Select } from "@material-ui/core";
import TopicComment from "./comments/TopicComment";
import TopicCommentSearchBox from "./comments/TopicCommentSearchBox";
import { InstantSearch, Configure } from "react-instantsearch-dom";
import algoliasearch from "algoliasearch";
import TopicCommentsStateResults from "./comments/TopicCommentsStateResults";

interface TopicCommentsHeader {
  topicId: string;
  category: string;
}

const TopicComments: React.FunctionComponent<TopicCommentsHeader> = ({
  topicId,
  category
}) => {
  const firebase = useFirebase();

  const [commentsQuery, setCommentsQuery] = useState(
    firebase.firestore
      .collection(Collection.Categories)
      .doc(category)
      .collection(Collection.Topics)
      .doc(topicId)
      .collection(Collection.Comments)
      .orderBy("createDate", "desc")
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

    let commentWidgets = comments.docs.map(commentDoc => {
      const comment = commentDoc.data() as CommentModel;
      return (
        <TopicComment key={commentDoc.id} comment={comment}></TopicComment>
      );
    });

    commentsElement = (
      <div className="container">
        {/* <InstantSearch
          indexName="dev_comments"
          searchClient={searchClient}
          stalledSearchDelay={200}
        > */}
        {/* <Configure filters={`topicId:${topicId}`}> */}
        <div className="row">
          <div className="text-center">
            <h3>See what our community has to say</h3>
          </div>
        </div>
        {/* <div className="d-flex" */}
        <div className="topic-comment-filters">
          <div className="d-flex row justify-content-between">
            <div className="col-md-6 col-sm-12">
              {/* <TopicCommentSearchBox /> */}
            </div>
            <div className="col-md-6 col-sm-12 d-flex row-reverse">
              <Select value="Sort by newest"></Select>
            </div>
          </div>
        </div>
        <div>{commentWidgets}</div>

        {/* <TopicCommentsStateResults nonSearchItems={commentWidgets} />
          </Configure>
        </InstantSearch> */}
      </div>
    );
  }

  return commentsElement;
};

export default TopicComments;
