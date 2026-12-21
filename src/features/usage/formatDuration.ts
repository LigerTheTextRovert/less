import type { AppRestrictionRule } from "@/lib/schemas";

export function formatDuration(ms: number): string {
  if (ms <= 0) return "0m";
  const totalMinutes = Math.floor(ms / 60_000);
  if (totalMinutes < 1) return "< 1m";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0m";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export interface RemainingInfo {
  text: string;
  isLimited: boolean;
  isExhausted: boolean;
}

export function getRemainingInfo(
  rule: AppRestrictionRule | undefined,
  usedMs: number,
  unlimitedLabel = "Unlimited",
): RemainingInfo {
  const limitMinutes =
    rule?.mode === "limited" ? rule.dailyLimitMinutes : null;
  if (limitMinutes === null) {
    return { text: unlimitedLabel, isLimited: false, isExhausted: false };
  }
  const remainingMs = Math.max(0, limitMinutes * 60_000 - usedMs);
  if (remainingMs <= 0) {
    return { text: "0m left", isLimited: true, isExhausted: true };
  }
  return {
    text: `${formatDuration(remainingMs)} left`,
    isLimited: true,
    isExhausted: false,
  };
}
