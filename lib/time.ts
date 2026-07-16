/**
 * Time utilities.
 * The client uses API-provided timestamps as the source of truth.
 * These helpers only format/compute display values.
 */

export function getRemainingMs(expiresAt: number): number {
  return Math.max(0, expiresAt - Date.now());
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatDropCountdown(ms: number): {
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSeconds = Math.ceil(ms / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export type UrgencyLevel = "normal" | "warning" | "critical";

export function getUrgencyLevel(ms: number): UrgencyLevel {
  const seconds = ms / 1000;
  if (seconds <= 10) return "critical";
  if (seconds <= 20) return "warning";
  return "normal";
}

export function getStockUrgency(
  available: number,
  total: number
): "low" | "medium" | "high" | null {
  if (available === 0) return null;
  const ratio = available / total;
  if (available <= 3 || ratio <= 0.1) return "low";
  if (available <= 7 || ratio <= 0.25) return "medium";
  return "high";
}
