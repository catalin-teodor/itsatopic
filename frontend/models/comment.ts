export interface CommentModel {
  id: string;
  text: string;
  createDate: Date;
  creatorId: string;
  parentCommentId?: string;
}
