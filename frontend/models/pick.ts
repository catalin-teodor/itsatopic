export enum Currency {
  RON = "RON",
  EUR = "EUR",
  USD = "USD"
}

export interface PickModel {
  id: string;
  name: string;
  description: string;
  currency: Currency;
  endDate?: Date;
  price: number;
  pictures: string[];
  category: string;
  creatorId: string;
  createDate: Date;
  vendorId: string;
  published: boolean;
  likeCount: number;
  priority?: number;
  joined: { [userId: string]: boolean };
  likes: { [userId: string]: boolean };
  minimumInterested: number;
  buffer: number;
  relatedTopicId: string;
  relatedPicks: { [userId: string]: string }; // We should store the category id as the value
}
