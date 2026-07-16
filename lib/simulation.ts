/**
 * Client-side simulation helpers.
 * These are display-only helpers. Inventory authority lives in mockApi.ts.
 */

export function getHypeLabel(watcherCount: number): string | null {
  if (watcherCount >= 3000) return "TRENDING NOW";
  if (watcherCount >= 1500) return "HIGH DEMAND";
  if (watcherCount >= 800) return "POPULAR";
  return null;
}

export function getHypeIntensity(watcherCount: number): "low" | "medium" | "high" | "extreme" {
  if (watcherCount >= 3000) return "extreme";
  if (watcherCount >= 1500) return "high";
  if (watcherCount >= 800) return "medium";
  return "low";
}
