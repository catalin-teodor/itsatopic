import { UserModel } from "../../models/user";

const UserSearchHit = hitDocument => {
  const user = hitDocument.hit as UserModel;
  return <p>{user.username}</p>;
};

export default UserSearchHit;
