export enum UserRole {
  Visitor = "visitor",
  User = "user",
  Vendor = "vendor",
  Moderator = "moderator",
  Manager = "manager"
}

export interface UserModel {
  photoId?: string;
  username?: string;
  role?: UserRole;
}
