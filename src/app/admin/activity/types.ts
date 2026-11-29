export type Purchase = {
  id: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  items: {
    productName: string;
    quantity: number;
    subtotal: number;
  }[];
};

export type CustomerHistory = {
  id: string;
  name: string;
  phone: string;
  orders: Purchase[];
};

export type WeeklyActivity = {
  customers: CustomerHistory[];
};
