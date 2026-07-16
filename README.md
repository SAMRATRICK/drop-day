# Drop Day

A production-quality flash-sale storefront for limited-stock product drops. Built as a frontend engineering assignment demonstrating contested-inventory UI, real-time state, and premium visual design.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Overview

Drop Day is a limited-edition product drop platform where scarcity and urgency are core to the experience. Products become available at scheduled times with finite stock. Multiple simulated shoppers compete for the same inventory in real time.

Key mechanics:
- **Scheduled drops**: Products transition from `upcoming → live` at their `dropAt` timestamp.
- **60-second holds**: Adding to cart creates a temporary reservation, not a purchase. The countdown is visible and urgent.
- **Competing shoppers**: Simulated shoppers reduce available stock every 8 seconds.
- **Realistic API**: 200–800ms latency, 10% random failure rate, server-authoritative expiry timestamps.
- **Checkout validation**: The API re-validates all holds at checkout time regardless of client state.

---

## Features

| Feature | Details |
|---|---|
| Scheduled drops | Products count down and go live automatically |
| Limited inventory | Stock bar + urgency labels ("ONLY 3 LEFT") |
| 60-second holds | API-issued expiry timestamp, client displays countdown |
| Hold expiry | Toast notification, visual expiry state, stock returned |
| Manual release | User can release any active hold |
| Simulated shoppers | Stock decreases in real time |
| API latency | 200–800ms per request |
| API failures | 10% random failure rate with retry UI |
| Checkout validation | Server-side hold re-validation at order time |
| Hype Meter | Live watcher counts with urgency labels |
| Cross-tab sync | BroadcastChannel keeps multiple tabs consistent |
| Responsive | Mobile-first, works on all screen sizes |

---

## Architecture

```
app/
  page.tsx                  — Root page, wires all sections
  layout.tsx                — HTML shell, fonts, metadata

components/
  layout/
    Header.tsx              — Sticky header, cart button, live indicator
    Hero.tsx                — Editorial hero with live stats
  drops/
    DropGrid.tsx            — Product grid, subscriptions, status polling
    ProductCard.tsx         — Individual product card with all states
    ProductSkeleton.tsx     — Loading skeleton cards
    ProductStatusBadge.tsx  — LIVE / SOON / SOLD OUT badge
    StockIndicator.tsx      — Progress bar + urgency labels
    DropCountdown.tsx       — Animated flip-style countdown
    HypeMeter.tsx           — Watcher count with intensity signals
  holds/
    HoldsDrawer.tsx         — Slide-over cart drawer
    HoldItem.tsx            — Individual hold row
    HoldTimer.tsx           — Per-hold countdown with urgency states
  checkout/
    CheckoutModal.tsx       — Modal shell (reviewing/success/failure)
    CheckoutSummary.tsx     — Order review with live timers
    CheckoutSuccess.tsx     — Confirmation with confetti
    CheckoutFailure.tsx     — Failure with expired hold details
  ui/
    Button.tsx              — Accessible, animated button
    Toast.tsx               — Notification system
    EmptyState.tsx          — No drops state
    ErrorState.tsx          — Load failure with retry

services/
  dropApi.ts                — Public API boundary (swap this for real backend)
  mockApi.ts                — In-memory simulation engine
  mockData.ts               — 10 realistic product fixtures

stores/
  dropStore.ts              — Products, loading state, stock updates
  holdStore.ts              — Holds, pending actions, expiry
  checkoutStore.ts          — Checkout flow state machine
  uiStore.ts                — Cart open/close, toast queue

lib/
  time.ts                   — Countdown math, urgency levels
  format.ts                 — Currency, number formatting
  simulation.ts             — Hype meter intensity helpers
  broadcastSync.ts          — BroadcastChannel cross-tab events

hooks/
  useCrossTabSync.ts        — Subscribes to cross-tab events
```

### State architecture (Zustand)

Four independent stores prevent unnecessary re-renders:

- `dropStore` — product data and stock updates from API subscriptions
- `holdStore` — hold lifecycle (add, release, expire); source of hold timers
- `checkoutStore` — checkout flow state machine (idle → reviewing → confirming → success/failure)
- `uiStore` — modal/drawer open state, toast queue

### API boundary

All components call `services/dropApi.ts`. This module currently proxies to `mockApi.ts` but the interface is designed to be replaced with:

```ts
// Replace mock imports with:
import { createHold } from "@/api/routes/holds"; // Next.js Route Handler
// or
const response = await fetch("/api/holds", { method: "POST", body: ... });
```

No component touches inventory directly.

### Inventory model

```
availableStock = totalStock - userHeldStock - competitorReservedStock - soldStock
```

The API enforces:
- `availableStock` never goes negative
- User-held stock is protected from competing shoppers
- Expired holds return stock to `availableStock`
- Checkout moves held stock to sold

### Hold expiry enforcement

1. The API generates `expiresAt = now + 60_000` at hold creation time.
2. The client uses `expiresAt - Date.now()` for display only.
3. A `setInterval(250ms)` in `HoldTimer` drives the countdown.
4. When `remaining <= 0`, `holdStore.expireHold()` fires — but the API also expires it independently on the next call.
5. At checkout, the API checks `hold.expiresAt <= serverNow` and rejects expired holds regardless of client state.

---

## Important Decisions

See [DECISIONS.md](./DECISIONS.md) for full rationale. Quick summary:

- **Wait-for-server on hold creation** — avoids showing phantom holds in a contested-inventory race.
- **API timestamps are authoritative** — `expiresAt` comes from the API, client clock is display-only.
- **Separate hold objects per addition** — each add gets its own 60-second window.
- **BroadcastChannel for cross-tab sync** — events broadcast, API remains authority.
- **Hype meter is cosmetic-only** — watcher counts never influence inventory.

---

## Limitations

- **In-memory state**: `mockApi.ts` stores all state in module-level Maps. A page reload resets all products and holds to their initial values.
- **No persistence**: Holds are not persisted to `localStorage` or a database. If the user refreshes mid-hold, the hold is lost from the client's view (though the API's in-memory state still holds it until expiry).
- **Serverless deployment**: If deployed to Vercel with the current mock backend approach, each serverless function invocation gets its own module instance. This means in a real serverless deployment, the in-memory API state would not be shared across requests. For production, replace `mockApi.ts` with a real database-backed service.
- **Single user simulation**: The mock API simulates other shoppers within a single shared module state. In a real multi-user system, concurrent mutations would be handled by the database layer.
- **Clock drift**: BroadcastChannel sync uses `Date.now()` from the receiving tab. In extreme drift scenarios (system clock changes), hold expiry display may be inaccurate, but the API-side expiry check uses its own `Date.now()` which remains correct.
