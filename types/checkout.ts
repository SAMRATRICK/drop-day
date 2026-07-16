import type { Hold } from "./hold";

export type CheckoutStatus =
  | "idle"
  | "reviewing"
  | "confirming"
  | "success"
  | "failure";

export type CheckoutFailureReason =
  | "hold_expired"
  | "insufficient_stock"
  | "network_error"
  | "unknown";

export type CheckoutOrder = {
  id: string;
  items: {
    holdId: string;
    productId: string;
    productName: string;
    productImage: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  createdAt: number;
};

export type CheckoutFailure = {
  reason: CheckoutFailureReason;
  message: string;
  expiredHoldIds: string[];
  failedHolds: Hold[];
};
