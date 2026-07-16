# Drop Day — Architecture Decisions

---

## 1. What exactly happens on screen the moment a hold expires?

The `HoldTimer` component polls `getRemainingMs(expiresAt)` every 250ms using the API-provided `expiresAt` timestamp. When `ms <= 0`, the following sequence fires:

1. `expireHold(holdId)` is called in `holdStore`, setting `hold.status = "expired"`.
2. The `HoldItem` component transitions into an expired visual state — desaturated image, red border, "Hold expired — returned to drop" label.
3. A toast notification fires: *"Your hold on 'Product Name' expired. The item was released back into the drop."*
4. After a 3-second display delay (to let the user read the message), the hold is removed from the list.
5. The API/service layer (`mockApi.ts`) independently expires the hold on the next mutation — it does not rely on the client to do this. This means even if the client timer fires slightly late due to tab throttling, the API will correctly reject the hold at checkout.

The item does not silently disappear. The expiry is announced via `aria-live` for screen reader users.

---

## 2. Whose clock is the truth — client or API layer? How do you handle drift?

**The API layer is the authority.** When a hold is created, the API returns `expiresAt` (a server-generated Unix timestamp). The client calculates `remaining = expiresAt - Date.now()` for display only — it never stores a client-generated duration.

Drift handling:
- The countdown is derived from `expiresAt - Date.now()`, so if the client clock is slightly fast, the displayed timer will count down faster but the API will validate correctly at checkout.
- At checkout, the API independently checks `hold.expiresAt <= Date.now()` (server time) and rejects expired holds regardless of what the client believes.
- At hold creation, if the client timer fires slightly early (e.g., due to browser tab throttling), the API simply returns the hold as valid when released — the `releaseHold` API call is idempotent for already-expired holds.
- We deliberately do not use `setInterval`-based mutations of server state from the client. The client only reads `Date.now()` for display math.

---

## 3. Optimistic UI or wait-for-server when placing a hold? Why?

**Wait for server confirmation.**

Rationale: The main failure mode in a contested-inventory system is showing a user a false reservation while another shopper wins the race. If we optimistically showed a hold before the API responds, and the API returned `INSUFFICIENT_STOCK`, we'd need to roll back — causing a jarring "phantom hold" experience that would undermine trust.

The tradeoff: ~200–800ms of perceived latency before the hold appears. We mitigate this with:
- A loading spinner on the "Add to hold" button with text "Placing hold..."
- The button is disabled during the request, preventing duplicate submissions
- On success, a toast immediately confirms: *"Hold placed on [product]. You have 60 seconds."*
- The cart drawer opens automatically to show the new hold with its timer

This makes the 400ms wait feel intentional rather than laggy.

---

## 4. Zustand vs Context API — why?

Zustand is the right tool here for several specific reasons:

- **Independent subscriptions**: Components can subscribe to `holds`, `products`, or `uiState` independently. A `HoldTimer` that re-renders every 250ms does not cause the `DropGrid` to re-render. With Context, any update would bubble through all consumers.
- **Global hold state without providers**: Holds need to be accessible from `Header` (count), `HoldsDrawer` (list), `HoldTimer` (expiry), `CheckoutSummary` (review), and product cards (pending state). Context would require either a massive single provider or complex provider nesting.
- **Timer-driven state**: `HoldTimer` calls `expireHold()` when a countdown reaches zero. With Zustand, this is a direct store mutation from any component. With Context, you'd need to lift the timer logic or thread callbacks through props.
- **Separation of concerns**: Splitting into `dropStore`, `holdStore`, `checkoutStore`, and `uiStore` keeps each domain isolated with its own selectors and actions — something Context discourage by making it verbose.
- **No boilerplate**: Zustand stores are plain functions. Adding a new action doesn't require wrapping in `useReducer`/`dispatch` patterns.

---

## 5. What does a user with two open tabs experience?

Cross-tab behavior is handled via the `BroadcastChannel` API (`lib/broadcastSync.ts` + `hooks/useCrossTabSync.ts`).

**What synchronizes:**
- **Hold released in Tab A**: Tab B removes the hold from its local state.
- **Hold expired in Tab A**: Tab B removes the expired hold from its local state.
- **Checkout completed in Tab A**: Tab B refreshes product stock from the API and shows a toast: *"Checkout completed in another tab."*
- **Stock updates**: Passed through inventory subscription callbacks.

**What does NOT synchronize (intentionally):**
- **New hold created in Tab A**: Tab B does not show the hold (holds are per-session context — Tab B doesn't know the hold ID and can't manage it). Tab B *will* see the stock reduction via inventory subscription.
- **Checkout validation**: Always re-validated by the API regardless of what either tab believes locally.

**The invariant that's always maintained**: The API service layer (`mockApi.ts`) contains the single source of truth for inventory and hold validity. A client tab can never bypass it, even with two tabs open. Checkout will reject expired holds even if one tab's timer hasn't fired yet.

**Fallback**: If `BroadcastChannel` is unavailable (e.g., some cross-origin iframe contexts), the app degrades gracefully — each tab operates independently, and the API remains authoritative for all mutations.

---

## 6. Wildcard Feature — Hype Meter

**What it does**: Each product displays a live "watchers" count that fluctuates every 3 seconds, simulating real-time interest. The mock API randomly adjusts watcher counts by ±20 per interval.

**UI effects by intensity**:
- `< 800 watchers` (low): Grey eye icon, count only, no label.
- `800–1499` (medium): Green eye icon, "POPULAR" badge.
- `1500–2999` (high): Yellow trending-up icon, "HIGH DEMAND" badge.
- `3000+` (extreme): Red flame icon, "TRENDING NOW" badge with red background.

**Why it was chosen**:
- It adds authentic urgency without affecting correctness — watcher counts are purely cosmetic.
- It exercises real-time UI update patterns (the same subscription model used for stock updates).
- It creates visual differentiation between products without arbitrary styling.
- Products with very high watcher counts that are "sold out" or "upcoming" reinforce FOMO.

**Why it does not affect inventory**: The watcher count is a display signal only. `availableStock`, hold creation, and checkout validation are entirely separate code paths. Even if watcher counts were manipulated, no inventory mutation is possible through the hype meter.

---

## Hold Quantity Design Decision

**Multiple holds of the same product are represented as separate `Hold` objects**, each with their own `expiresAt` timestamp, rather than merging into a single hold with increased `quantity`.

Rationale:
- Each "Add to hold" action hits the API independently, getting a fresh 60-second window.
- Separate holds can expire independently — if the first hold expires, the second is unaffected.
- This maps cleanly to how a real backend would model it: each reservation is a distinct transaction.
- The UI renders each hold separately with its own countdown timer, which is clearer than a merged hold with an ambiguous shared expiry.
