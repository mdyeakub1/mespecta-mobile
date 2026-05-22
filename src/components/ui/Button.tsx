import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/cn";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-primary text-primary-foreground shadow-lift",
        variant === "secondary" && "bg-white text-foreground shadow-soft ring-1 ring-border",
        variant === "ghost" && "bg-transparent text-muted",
        variant === "danger" && "bg-danger text-white shadow-soft",
        variant === "success" && "bg-success text-white shadow-soft",
        size === "sm" && "min-h-10 px-4 text-sm",
        size === "md" && "min-h-12 px-5 text-[15px]",
        size === "lg" && "min-h-14 px-6 text-base",
        className,
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  ),
);

Button.displayName = "Button";
