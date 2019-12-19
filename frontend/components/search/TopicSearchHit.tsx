import { TopicModel } from "../../models/topic";
import Link from "next/link";

const TopicSearchHit = hitDocument => {
  const topic = hitDocument.hit as TopicModel;
  return (
    <Link href={`/communities/${topic.categoryId}/topics/${topic.id}`}>
      <p>{topic.name}</p>
    </Link>
  );
};

export default TopicSearchHit;
