import { connectHits } from "react-instantsearch-dom";
import { TopicModel } from "../../models/topic";
import TopicListItem from "./TopicListitem";

const TopicHomeHits = ({ hits }) => {
  const topics = hits as TopicModel[];
  const topicWidgets = topics.map(topic => (
    <TopicListItem
      key={topic.id}
      topic={topic}
      category={topic.categoryId}
    ></TopicListItem>
  ));

  return <div className="row">{topicWidgets}</div>;
};

export default connectHits(TopicHomeHits);
