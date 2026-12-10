import type { ReactNode } from "react";

/** Full-page wool felt that the whole app sits on. */
export function FeltBackground({ children }: { children: ReactNode }) {
  return <div className="felt relative min-h-dvh overflow-x-clip">{children}</div>;
}
