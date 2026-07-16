/**
 * dropApi.ts — Public API boundary.
 *
 * All UI components call through this module. This layer can be swapped out
 * to call real Next.js Route Handlers, a REST API, or GraphQL without touching
 * any component code.
 */

import type { Product } from "@/types/product";
import type { Hold } from "@/types/hold";
import type { CheckoutOrder, CheckoutFailure } from "@/types/checkout";
import type { ApiResult } from "@/types/api";
import * as mock from "./mockApi";

export async function getProducts(): Promise<ApiResult<Product[]>> {
  return mock.getProducts();
}

export async function getProduct(productId: string): Promise<ApiResult<Product>> {
  return mock.getProduct(productId);
}

export async function createHold(
  productId: string,
  quantity: number
): Promise<ApiResult<Hold>> {
  return mock.createHold(productId, quantity);
}

export async function releaseHold(holdId: string): Promise<ApiResult<void>> {
  return mock.releaseHold(holdId);
}

export async function getActiveHolds(): Promise<ApiResult<Hold[]>> {
  return mock.getActiveHolds();
}

export async function checkout(): Promise<
  ApiResult<CheckoutOrder | CheckoutFailure>
> {
  return mock.checkout();
}

export function subscribeToInventoryUpdates(
  callback: (productId: string, stock: number) => void
): () => void {
  return mock.subscribeToInventoryUpdates(callback);
}

export function subscribeToWatcherUpdates(
  callback: (productId: string, count: number) => void
): () => void {
  return mock.subscribeToWatcherUpdates(callback);
}
