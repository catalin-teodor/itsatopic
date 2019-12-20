export interface NotificationModel {
  id: string;
  title: string;
  body: string;
  relatedObjectType: string;
  relatedObjectPath: string;
  targetUserId: string;
  pictureUrl: string;
  viewed: boolean;
}
