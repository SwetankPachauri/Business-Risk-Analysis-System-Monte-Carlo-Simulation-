import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, id, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="label-eyebrow">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          "h-10 rounded bg-surface-raised border border-border px-3 text-sm font-data text-text-primary placeholder:text-text-tertiary",
          "focus:border-accent focus:outline-none transition-colors",
          error && "border-danger",
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-2xs text-text-tertiary">{hint}</p>}
      {error && <p className="text-2xs text-danger">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";
