import { PickModel } from "../../models/pick";
import Link from "next/link";

const PickSearchHit = hitDocument => {
  const pick = hitDocument.hit as PickModel;
  return (
    <Link href={`/communities/${pick.category}/picks/${pick.id}`}>
      <p>{pick.name}</p>
    </Link>
  );
};

export default PickSearchHit;
