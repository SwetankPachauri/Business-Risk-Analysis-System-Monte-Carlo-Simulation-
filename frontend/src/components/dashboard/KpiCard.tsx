import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon?: LucideIcon;
  tone?: "success" | "warning" | "danger" | "accent" | "neutral";
  delay?: number;
}

const TONE_BORDER: Record<string, string> = {
  success: "before:bg-success",
  warning: "before:bg-warning",
  danger: "before:bg-danger",
  accent: "before:bg-accent",
  neutral: "before:bg-text-tertiary",
};

const TONE_TEXT: Record<string, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  accent: "text-accent",
  neutral: "text-text-primary",
};

export function KpiCard({ label, value, sublabel, icon: Icon, tone = "neutral", delay = 0 }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
      className={cn(
        "relative bg-surface border border-border rounded px-5 py-4 overflow-hidden",
        "before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px]",
        TONE_BORDER[tone]
      )}
    >
      <div className="flex items-start justify-between">
        <span className="label-eyebrow">{label}</span>
        {Icon && <Icon size={15} strokeWidth={1.5} className="text-text-tertiary" />}
      </div>
      <div className={cn("font-data text-2xl font-semibold mt-2 tabular-nums", TONE_TEXT[tone])}>
        {value}
      </div>
      {sublabel && <div className="text-2xs text-text-tertiary mt-1">{sublabel}</div>}
    </motion.div>
  );
}
