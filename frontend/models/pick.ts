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
  startDate: Date;
  endDate?: Date;
  enableComments: boolean;
  price: number;
  pictures: string[];
  category: string;
}
