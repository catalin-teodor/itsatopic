export interface CommentModel {
  id: string;
  text: string;
  createDate: Date;
  creatorId: string;
  creatorName: string;
  creatorPhotoId: string;
  parentCommentId?: string;
  category: string;
  topicId: string;
}
