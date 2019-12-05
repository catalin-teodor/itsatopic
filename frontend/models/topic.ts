export interface TopicModel {
  creatorId?: string;
  categoryId?: string;
  associatedPickId?: string;
  name?: string;
  description?: string;
  id?: string;
  pictures?: string[];
  createdAt?: Date;
  editedAt?: Date;
  participants?: { [userId: string]: boolean };
}
