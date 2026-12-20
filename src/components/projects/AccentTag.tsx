/** Small square mono tag. Accent tags carry Charcoal ink, Cobalt carries Paper (brand 02.2). */
import type { ReactNode } from "react";
import type { Accent } from "@/data/site";

export function AccentTag({ accent, children }: { accent: Accent | "line"; children: ReactNode }) {
  if (accent === "line") return <span className="chip-tag border border-line text-muted-foreground">{children}</span>;
  return <span className={`chip-tag bg-tile-${accent} ${accent === "cobalt" ? "text-paper" : "text-charcoal"}`}>{children}</span>;
}
