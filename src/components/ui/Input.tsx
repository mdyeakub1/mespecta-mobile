import { forwardRef } from "react";
import { cn } from "@/shared/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  icon?: React.ReactNode;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, hint, icon, className, ...props }, ref) => (
  <label className="block">
    {label ? <span className="mb-2 block text-sm font-semibold text-foreground">{label}</span> : null}
    <span className="relative block">
      {icon ? <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">{icon}</span> : null}
      <input
        ref={ref}
        className={cn(
          "h-13 w-full rounded-2xl border border-border bg-white px-4 text-base text-foreground outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10",
          icon && "pl-11",
          className,
        )}
        {...props}
      />
    </span>
    {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
  </label>
));

Input.displayName = "Input";
