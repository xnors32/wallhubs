import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-mist-100 text-ink-950 shadow-[0_10px_30px_-12px_rgba(255,255,255,0.35)] hover:bg-white hover:shadow-[0_14px_40px_-14px_rgba(255,255,255,0.45)]",
  secondary:
    "glass text-mist-100 hover:bg-white/[0.09] hover:border-white/15",
  ghost: "text-mist-300 hover:bg-white/[0.06] hover:text-mist-100",
  outline:
    "border border-white/12 bg-transparent text-mist-200 hover:border-white/25 hover:bg-white/[0.04]",
  danger:
    "border border-rose/25 bg-rose/10 text-rose hover:bg-rose/15 hover:border-rose/40",
};

const sizes: Record<Size, string> = {
  sm: "h-8 rounded-lg px-3 text-[12.5px] gap-1.5",
  md: "h-10 rounded-xl px-4 text-[13.5px] gap-2",
  lg: "h-12 rounded-2xl px-5 text-sm gap-2.5",
  icon: "h-10 w-10 rounded-xl justify-center",
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex select-none items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950",
        "disabled:pointer-events-none disabled:opacity-40",
        "active:scale-[0.985]",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
