export interface CommentModel {
  id: string;
  text: string;
  rawText: string;
  createDate: firebase.firestore.Timestamp;
  creatorId: string;
  creatorName: string;
  creatorPhotoId: string;
  parentCommentId?: string;
  category: string;
  topicId: string;
  likes: { [userId: string]: boolean };
  likeCount: number;
}
