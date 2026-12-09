import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");

  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-[11px] border border-white/12",
        "bg-gradient-to-br from-white/[0.14] via-white/[0.05] to-white/[0.02]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_24px_-12px_rgba(0,0,0,0.9)]",
        "h-9 w-9",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(151,167,255,0.42),transparent_65%)]" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="relative h-[18px] w-[18px]"
        aria-hidden
      >
        <defs>
          <linearGradient id={`logo-${id}`} x1="3" y1="8" x2="21" y2="16">
            <stop stopColor="#dfe4ff" />
            <stop offset="0.5" stopColor="#a7b4ff" />
            <stop offset="1" stopColor="#86e7c9" />
          </linearGradient>
        </defs>
        <path
          d="M3.5 14.5c2.4 0 2.4-5 4.8-5s2.4 5 4.8 5 2.4-5 4.8-5 2.4 5 2.6 5"
          stroke={`url(#logo-${id})`}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        "group flex items-center gap-2.5 rounded-xl pr-2 outline-none",
        "focus-visible:ring-2 focus-visible:ring-accent/50",
        className,
      )}
      aria-label="Wallflow home"
    >
      <LogoMark />
      <span className="hidden font-display text-[17px] font-semibold tracking-[-0.035em] text-mist-100 sm:block">
        wallflow
      </span>
    </Link>
  );
}
