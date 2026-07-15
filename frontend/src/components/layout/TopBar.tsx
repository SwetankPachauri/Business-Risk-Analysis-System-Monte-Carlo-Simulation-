import { useEffect, useState } from "react";
import { useAnalysisStore } from "@/store/useAnalysisStore";

export function TopBar() {
  const { input, result, isLoading } = useAnalysisStore();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="h-16 sticky top-0 z-10 border-b border-border bg-bg/95 backdrop-blur-sm flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <span className="label-eyebrow">Active Entity</span>
        <span className="font-data text-sm text-text-primary">
          {result?.company_name ?? input.company_name}
        </span>
        {isLoading && (
          <span className="text-2xs text-accent animate-pulse">RUNNING SIMULATION...</span>
        )}
      </div>

      <div className="flex items-center gap-6">
        {result && (
          <div className="flex items-center gap-2 text-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            <span className="text-text-secondary">10,000 PATHS &middot; SEED 42</span>
          </div>
        )}
        <span className="font-data text-2xs text-text-tertiary tabular-nums">
          {now.toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" })}{" "}
          {now.toLocaleTimeString("en-US", { hour12: false })}
        </span>
      </div>
    </header>
  );
}
