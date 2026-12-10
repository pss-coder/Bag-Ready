import type { ReactNode } from "react";

/** Brushed-steel fridge door: the whole app sits on it. */
export function FridgeDoor({ children }: { children: ReactNode }) {
  return (
    <div className="fridge-door relative min-h-dvh overflow-x-clip">
      {/* Freezer seam */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[176px] h-px bg-black/10 shadow-[0_1px_0_rgb(255_255_255/0.6)] dark:shadow-[0_1px_0_rgb(255_255_255/0.05)]" />
      {/* Door handle */}
      <div
        aria-hidden
        className="fridge-handle pointer-events-none fixed top-[22vh] right-0 h-[38vh] w-2 rounded-l-full sm:right-3 sm:w-3.5 sm:rounded-full"
      />
      {children}
    </div>
  );
}

export function MagnetBoard({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">{children}</div>
  );
}
