import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  Building2,
  LineChart,
  Dice5,
  GitBranch,
  Activity,
  FileBarChart,
  Settings as SettingsIcon,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutGrid },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/financials", label: "Analysis", icon: LineChart },
  { to: "/monte-carlo", label: "Monte Carlo", icon: Dice5 },
  { to: "/scenario", label: "Scenario Analysis", icon: GitBranch },
  { to: "/sensitivity", label: "Sensitivity Analysis", icon: Activity },
  { to: "/report", label: "Reports", icon: FileBarChart },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar() {
  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 border-r border-border bg-surface flex flex-col">
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
        <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_2px_#00E5FF]" />
        <div>
          <div className="font-data text-sm font-semibold tracking-wide text-text-primary">
            B&middot;I&middot;Q&middot;F
          </div>
          <div className="text-2xs text-text-tertiary tracking-wide -mt-0.5">
            FORECASTING PLATFORM
          </div>
        </div>
      </div>

      <div className="px-3 pt-3">
        <NavLink
          to="/input"
          className={({ isActive }) =>
            cn(
              "flex items-center justify-center gap-2 h-9 rounded text-xs font-medium transition-colors",
              isActive ? "bg-accent text-bg" : "bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20"
            )
          }
        >
          <Plus size={14} strokeWidth={2} /> New Analysis
        </NavLink>
      </div>

      <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors",
                isActive
                  ? "bg-accent/10 text-accent border-l-2 border-accent -ml-px"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-raised border-l-2 border-transparent -ml-px"
              )
            }
          >
            <Icon size={16} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between text-2xs text-text-tertiary">
          <span>ENGINE v1.0</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            LIVE
          </span>
        </div>
      </div>
    </aside>
  );
}
