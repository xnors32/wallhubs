import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[2200px] px-4 pb-28 pt-[104px] sm:px-6 sm:pt-[116px] md:pb-24 lg:px-10 2xl:px-12",
        className,
      )}
    >
      {children}
    </main>
  );
}
