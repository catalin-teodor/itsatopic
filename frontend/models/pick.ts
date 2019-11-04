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
  enableComments: boolean;
  price: number;
  pictures: string[];
  category: string;
  creatorId: string;
  createDate: Date;
  vendorId: string;
  published: boolean;
  joined: { [userId: string]: any };
}
