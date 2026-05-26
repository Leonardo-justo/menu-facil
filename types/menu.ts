export type OrderStatus = "received" | "preparing" | "ready" | "delivered" | "canceled";

export type Restaurant = {
  id: string;
  name: string;
  slug: string;
  phone: string;
  address: string;
  open: string;
  close: string;
  planPrice: number;
  active: boolean;
};

export type Category = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  active: boolean;
};

export type Product = {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  prep: number;
  image: string;
  active: boolean;
  featured: boolean;
};

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  restaurantId: string;
  customer: string;
  phone: string;
  type: "Retirada" | "Entrega" | "Mesa";
  address: string;
  paymentMethod: "Pix" | "Cartao de credito" | "Cartao de debito" | "Dinheiro";
  note: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type MenuData = {
  restaurant: Restaurant;
  categories: Category[];
  products: Product[];
  orders: Order[];
};
