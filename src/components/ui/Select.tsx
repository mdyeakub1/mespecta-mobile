import { cn } from "@/shared/cn";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  options: Array<{ value: string | number; label: string }>;
};

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <label className="block">
      {label ? <span className="mb-2 block text-sm font-semibold text-foreground">{label}</span> : null}
      <select
        className={cn(
          "h-13 w-full rounded-2xl border border-border bg-white px-4 text-base text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10",
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
