import React from "react";
import { useCurrentUser } from "./useCurrentUser";
import { UserRole } from "../models/user";

export const usePermissions = (
  requiredRole: UserRole
): [boolean, boolean, any] => {
  const [user, userLoading, userError] = useCurrentUser();

  if (userLoading) {
    return [null, true, null];
  }
  if (userError) {
    return [null, false, userError];
  }

  const indexOrder = [
    UserRole.Visitor,
    UserRole.User,
    UserRole.Vendor,
    UserRole.Moderator,
    UserRole.Manager
  ];
  const requiredRoleIndex = indexOrder.indexOf(requiredRole);
  const currentUserRoleIndex = indexOrder.indexOf(
    user ? user.role : UserRole.Visitor
  );

  return [requiredRoleIndex <= currentUserRoleIndex, false, null];
};
