import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<ButtonVariant, string> = {
      primary: "bg-primary text-primary-foreground shadow-soft active:bg-blue-700",
      secondary: "bg-secondary text-secondary-foreground active:bg-slate-200",
      ghost: "bg-transparent text-slate-700 active:bg-slate-100",
      danger: "bg-red-600 text-white shadow-soft active:bg-red-700",
      success: "bg-emerald-600 text-white shadow-soft active:bg-emerald-700",
      warning: "bg-orange-500 text-white shadow-soft active:bg-orange-600",
    };
    const sizes = {
      sm: "h-10 px-4 text-sm",
      md: "h-12 px-5 text-sm",
      lg: "h-14 px-6 text-base",
      icon: "h-12 w-12",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all disabled:pointer-events-none disabled:opacity-50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
