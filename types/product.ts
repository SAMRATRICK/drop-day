export type ProductStatus = "live" | "upcoming" | "sold_out";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  totalStock: number;
  availableStock: number;
  dropAt: number; // Unix timestamp ms
  status: ProductStatus;
  watcherCount: number; // Hype meter
};
