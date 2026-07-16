/**
 * Mock API — simulates a real backend with:
 * - Artificial latency (200–800ms)
 * - Configurable failure rate
 * - Inventory management
 * - Hold lifecycle (create, expire, release)
 * - Simulated competing shoppers
 * - Server-authoritative timestamps
 */

import type { Product } from "@/types/product";
import type { Hold } from "@/types/hold";
import type { CheckoutOrder, CheckoutFailure } from "@/types/checkout";
import type { ApiResult } from "@/types/api";
import { INITIAL_PRODUCTS } from "./mockData";

// ─── Configuration ────────────────────────────────────────────────────────────

const HOLD_DURATION_MS = 60_000; // 60 seconds
const FAILURE_RATE = 0.1; // 10% random failure
const MIN_LATENCY = 200;
const MAX_LATENCY = 800;
const SHOPPER_INTERVAL_MS = 8_000; // Simulate shoppers every 8s
const WATCHER_UPDATE_INTERVAL_MS = 3_000;

// ─── In-memory state (server-side truth) ──────────────────────────────────────

type ServerProduct = Product & { userHeldStock: number };
type ServerHold = Hold & { _active: boolean };

const products = new Map<string, ServerProduct>(
  INITIAL_PRODUCTS.map((p) => [p.id, { ...p, userHeldStock: 0 }])
);

const holds = new Map<string, ServerHold>();

let shopperInterval: ReturnType<typeof setInterval> | null = null;
let watcherInterval: ReturnType<typeof setInterval> | null = null;
let inventoryListeners = new Set<(productId: string, stock: number) => void>();

// ─── Simulation helpers ───────────────────────────────────────────────────────

function randomLatency(): Promise<void> {
  const delay = MIN_LATENCY + Math.random() * (MAX_LATENCY - MIN_LATENCY);
  return new Promise((r) => setTimeout(r, delay));
}

function shouldFail(): boolean {
  return Math.random() < FAILURE_RATE;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function expireHolds(): void {
  const now = Date.now();
  for (const hold of holds.values()) {
    if (hold._active && hold.expiresAt <= now) {
      hold._active = false;
      hold.status = "expired";
      // Return stock to available pool
      const product = products.get(hold.productId);
      if (product) {
        product.availableStock = Math.min(
          product.totalStock,
          product.availableStock + hold.quantity
        );
        product.userHeldStock = Math.max(
          0,
          product.userHeldStock - hold.quantity
        );
        notifyInventoryListeners(product.id, product.availableStock);
      }
    }
  }
}

function notifyInventoryListeners(productId: string, stock: number): void {
  inventoryListeners.forEach((cb) => cb(productId, stock));
}

function updateProductStatuses(): void {
  const now = Date.now();
  for (const product of products.values()) {
    if (product.status === "upcoming" && product.dropAt <= now) {
      product.status = "live";
      notifyInventoryListeners(product.id, product.availableStock);
    }
    if (product.status === "live" && product.availableStock === 0) {
      product.status = "sold_out";
    }
  }
}

// Simulate other shoppers competing for stock
function startSimulation(): void {
  if (shopperInterval) return;

  shopperInterval = setInterval(() => {
    expireHolds();
    updateProductStatuses();

    const liveProducts = Array.from(products.values()).filter(
      (p) => p.status === "live" && p.availableStock > 0
    );

    if (liveProducts.length === 0) return;

    // Pick 1-2 random products
    const count = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const product = liveProducts[Math.floor(Math.random() * liveProducts.length)];
      if (!product) continue;

      // Other shopper takes 1 unit (respects available stock — not user held)
      const take = 1;
      if (product.availableStock >= take) {
        product.availableStock -= take;
        if (product.availableStock === 0) {
          product.status = "sold_out";
        }
        notifyInventoryListeners(product.id, product.availableStock);
      }
    }
  }, SHOPPER_INTERVAL_MS);

  // Fluctuate watcher counts
  watcherInterval = setInterval(() => {
    for (const product of products.values()) {
      const delta = Math.floor(Math.random() * 60) - 20;
      product.watcherCount = Math.max(10, product.watcherCount + delta);
    }
  }, WATCHER_UPDATE_INTERVAL_MS);
}

function stopSimulation(): void {
  if (shopperInterval) clearInterval(shopperInterval);
  if (watcherInterval) clearInterval(watcherInterval);
  shopperInterval = null;
  watcherInterval = null;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getProducts(): Promise<ApiResult<Product[]>> {
  await randomLatency();
  expireHolds();
  updateProductStatuses();

  if (shouldFail()) {
    return { ok: false, error: "Failed to load drop data. Please try again.", code: "FETCH_FAILED" };
  }

  startSimulation();
  return { ok: true, data: Array.from(products.values()) };
}

export async function getProduct(productId: string): Promise<ApiResult<Product>> {
  await randomLatency();
  expireHolds();
  updateProductStatuses();

  const product = products.get(productId);
  if (!product) {
    return { ok: false, error: "Product not found.", code: "NOT_FOUND" };
  }
  return { ok: true, data: product };
}

export async function createHold(
  productId: string,
  quantity: number
): Promise<ApiResult<Hold>> {
  await randomLatency();
  expireHolds();
  updateProductStatuses();

  if (shouldFail()) {
    return { ok: false, error: "Failed to place hold. Please try again.", code: "HOLD_FAILED" };
  }

  const product = products.get(productId);
  if (!product) {
    return { ok: false, error: "Product not found.", code: "NOT_FOUND" };
  }
  if (product.status !== "live") {
    return { ok: false, error: "This drop is not currently live.", code: "NOT_LIVE" };
  }
  if (product.availableStock < quantity) {
    return {
      ok: false,
      error: `Only ${product.availableStock} unit${product.availableStock !== 1 ? "s" : ""} available.`,
      code: "INSUFFICIENT_STOCK",
    };
  }

  const now = Date.now();
  const hold: ServerHold = {
    id: `hold-${generateId()}`,
    productId,
    productName: product.name,
    productImage: product.image,
    productPrice: product.price,
    quantity,
    expiresAt: now + HOLD_DURATION_MS,
    createdAt: now,
    status: "active",
    _active: true,
  };

  // Reserve stock
  product.availableStock -= quantity;
  product.userHeldStock += quantity;
  if (product.availableStock === 0) {
    product.status = "sold_out";
  }
  notifyInventoryListeners(product.id, product.availableStock);

  holds.set(hold.id, hold);

  // Return hold without internal fields
  const { _active, ...publicHold } = hold;
  return { ok: true, data: publicHold };
}

export async function releaseHold(holdId: string): Promise<ApiResult<void>> {
  await randomLatency();
  expireHolds();

  if (shouldFail()) {
    return { ok: false, error: "Failed to release hold. Please try again.", code: "RELEASE_FAILED" };
  }

  const hold = holds.get(holdId);
  if (!hold) {
    return { ok: false, error: "Hold not found.", code: "NOT_FOUND" };
  }
  if (!hold._active) {
    // Already expired or released — not an error for the client
    return { ok: true, data: undefined };
  }

  hold._active = false;
  hold.status = "released";

  const product = products.get(hold.productId);
  if (product) {
    product.availableStock = Math.min(
      product.totalStock,
      product.availableStock + hold.quantity
    );
    product.userHeldStock = Math.max(0, product.userHeldStock - hold.quantity);
    if (product.status === "sold_out" && product.availableStock > 0) {
      product.status = "live";
    }
    notifyInventoryListeners(product.id, product.availableStock);
  }

  return { ok: true, data: undefined };
}

export async function getActiveHolds(): Promise<ApiResult<Hold[]>> {
  await randomLatency();
  expireHolds();

  const activeHolds = Array.from(holds.values())
    .filter((h) => h._active)
    .map(({ _active, ...hold }) => hold);

  return { ok: true, data: activeHolds };
}

export async function checkout(): Promise<
  ApiResult<CheckoutOrder | CheckoutFailure>
> {
  await randomLatency();
  expireHolds();

  if (shouldFail()) {
    return {
      ok: false,
      error: "Checkout failed due to a network error. Please try again.",
      code: "CHECKOUT_NETWORK_ERROR",
    };
  }

  const activeHolds = Array.from(holds.values()).filter((h) => h._active);

  if (activeHolds.length === 0) {
    return { ok: false, error: "No active holds to checkout.", code: "NO_HOLDS" };
  }

  // Check for expired holds (clock drift protection — validate server-side)
  const now = Date.now();
  const expiredHolds = activeHolds.filter((h) => h.expiresAt <= now);

  if (expiredHolds.length > 0) {
    // Expire them properly
    for (const hold of expiredHolds) {
      hold._active = false;
      hold.status = "expired";
      const product = products.get(hold.productId);
      if (product) {
        product.availableStock = Math.min(
          product.totalStock,
          product.availableStock + hold.quantity
        );
        product.userHeldStock = Math.max(0, product.userHeldStock - hold.quantity);
        notifyInventoryListeners(product.id, product.availableStock);
      }
    }

    const { _active: _a, ...firstExpired } = expiredHolds[0];

    return {
      ok: false,
      error: "CHECKOUT_HOLD_EXPIRED",
      code: "CHECKOUT_HOLD_EXPIRED",
    };
  }
  // All holds valid — process order
  const order: CheckoutOrder = {
    id: `ORD-${generateId().toUpperCase().slice(0, 8)}`,
    items: activeHolds.map((h) => ({
      holdId: h.id,
      productId: h.productId,
      productName: h.productName,
      productImage: h.productImage,
      quantity: h.quantity,
      price: h.productPrice,
    })),
    total: activeHolds.reduce((sum, h) => sum + h.productPrice * h.quantity, 0),
    createdAt: now,
  };

  // Mark holds as purchased, update product stock
  for (const hold of activeHolds) {
    hold._active = false;
    hold.status = "purchased";
    const product = products.get(hold.productId);
    if (product) {
      product.userHeldStock = Math.max(0, product.userHeldStock - hold.quantity);
      // Stock was already reserved from availableStock — now it's sold
    }
  }

  return { ok: true, data: order };
}

export function subscribeToInventoryUpdates(
  callback: (productId: string, stock: number) => void
): () => void {
  inventoryListeners.add(callback);
  return () => {
    inventoryListeners.delete(callback);
  };
}

export function subscribeToWatcherUpdates(
  callback: (productId: string, count: number) => void
): () => void {
  // Poll watcher counts and broadcast
  const interval = setInterval(() => {
    for (const product of products.values()) {
      callback(product.id, product.watcherCount);
    }
  }, WATCHER_UPDATE_INTERVAL_MS);

  return () => clearInterval(interval);
}

// Expose for testing
export function _resetState() {
  holds.clear();
  stopSimulation();
  INITIAL_PRODUCTS.forEach((p) => {
    products.set(p.id, { ...p, userHeldStock: 0 });
  });
}
