import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, opts: { compact?: boolean } = {}): string {
  if (opts.compact) {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
    return `${sign}$${abs.toFixed(0)}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatMultiple(value: number, digits = 2): string {
  return `${value.toFixed(digits)}x`;
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);
}

/** Maps risk_category strings to the platform's semantic colors. */
export function riskCategoryColor(category: string): string {
  if (category === "LOW RISK") return "var(--color-success, #00FF88)";
  if (category === "HIGH RISK") return "var(--color-danger, #FF4D4F)";
  return "#FFB020";
}

export function riskCategoryTextClass(category: string): string {
  if (category === "LOW RISK") return "text-success";
  if (category === "HIGH RISK") return "text-danger";
  return "text-warning";
}

/** Maps investment verdict strings to the platform's semantic colors. */
export function verdictColorClass(verdict: string): string {
  if (verdict === "ATTRACTIVE") return "text-success";
  if (verdict === "RISKY") return "text-danger";
  return "text-warning";
}

export function verdictHex(verdict: string): string {
  if (verdict === "ATTRACTIVE") return "#00FF88";
  if (verdict === "RISKY") return "#FF4D4F";
  return "#FFB020";
}

export const SCENARIO_COLORS: Record<string, string> = {
  "Bull Case": "#00FF88",
  "Base Case": "#FFB020",
  "Bear Case": "#FF4D4F",
};
