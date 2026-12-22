import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { isServerPage } from "@/lib/firstPage";

/**
 * A place in a pre-rendered page that the Worker fills with content from the database
 * (projects, blog posts), so it is readable before, and without, JavaScript. React keeps
 * whatever the server put there until the data loads. After an in-app navigation there is no
 * server content, so it shows `children` (the usual loading placeholder).
 */
export function ServerSlot({ name, className, children }: { name: string; className?: string; children?: ReactNode }) {
  const { pathname } = useLocation();
  const server = import.meta.env.SSR || (isServerPage(pathname) && !!document.getElementById("root")?.hasAttribute("data-hydrate"));
  if (!server) return <>{children}</>;
  return (
    <div
      className={className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: import.meta.env.SSR ? `<!--slot:${name}-->` : "" }}
    />
  );
}
