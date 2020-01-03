export interface UserPrivate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  notifications: {
    email: boolean;
    push: boolean;
  };
  braintreeId: string;
  notificationTokens: { [key: string]: boolean };
}

export default UserPrivate;
