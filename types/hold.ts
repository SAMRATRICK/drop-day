export type HoldStatus = "active" | "expired" | "released" | "purchased";

export type Hold = {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  productPrice: number;
  quantity: number;
  expiresAt: number; // Unix timestamp ms — API-provided, source of truth
  createdAt: number; // Unix timestamp ms
  status: HoldStatus;
};
