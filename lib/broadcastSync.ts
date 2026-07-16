/**
 * BroadcastChannel-based cross-tab synchronization.
 *
 * This module allows multiple browser tabs to stay in sync on hold state.
 * The API/service layer remains the authority — this just propagates events
 * so other tabs can refresh their state without user action.
 *
 * DESIGN DECISION: We broadcast events (hold added, hold released, hold expired)
 * rather than full state, to avoid race conditions from concurrent state merges.
 * The receiving tab re-reads from the API after receiving a significant event.
 */

type SyncMessage =
  | { type: "HOLD_ADDED"; holdId: string; productId: string }
  | { type: "HOLD_RELEASED"; holdId: string; productId: string }
  | { type: "HOLD_EXPIRED"; holdId: string; productId: string }
  | { type: "CHECKOUT_COMPLETED" }
  | { type: "STOCK_UPDATE"; productId: string; availableStock: number };

const CHANNEL_NAME = "drop-day-sync";

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined") return null;
  if (!("BroadcastChannel" in window)) return null;

  if (!channel) {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
    } catch {
      return null;
    }
  }

  return channel;
}

export function broadcastEvent(message: SyncMessage): void {
  getChannel()?.postMessage(message);
}

export function listenForSyncEvents(
  handler: (message: SyncMessage) => void
): () => void {
  const ch = getChannel();
  if (!ch) return () => {};

  const listener = (event: MessageEvent<SyncMessage>) => {
    handler(event.data);
  };

  ch.addEventListener("message", listener);
  return () => ch.removeEventListener("message", listener);
}

export function closeSyncChannel(): void {
  channel?.close();
  channel = null;
}
