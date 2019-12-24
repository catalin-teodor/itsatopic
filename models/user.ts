export enum UserRole {
  Visitor = "visitor",
  User = "user",
  Vendor = "vendor",
  Moderator = "moderator",
  Manager = "manager"
}

export interface UserModel {
  id?: string;
  photoId?: string;
  username?: string;
  role?: UserRole;
  communities: { [communityId: string]: boolean };
}
