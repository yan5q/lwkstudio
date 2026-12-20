/** Who made it: a small monogram tile in the person's accent and their name, optionally linked to their own site. */
import { ArrowUpRight } from "lucide-react";
import { MonogramTile } from "@/components/Logo";
import { iconProps } from "@/components/brand";
import { personById } from "@/data/site";
import type { Owner } from "@/lib/contract";
import { ownerName } from "./owner";

export function OwnerBadge({
  owner,
  link = false,
  size = 22,
  showSite = false,
  className = "",
}: {
  owner: Owner;
  /** Link the name to the person's own site (never for the studio). */
  link?: boolean;
  size?: number;
  /** Show the site's domain after the name. */
  showSite?: boolean;
  className?: string;
}) {
  const person = owner === "studio" ? null : personById(owner);
  const tone = person ? person.accent : "charcoal";
  const name = ownerName(owner);
  const body = (
    <>
      <MonogramTile size={size} tone={tone} />
      <span className="font-medium text-foreground">{name}</span>
      {person && showSite && <span className="label normal-case">{person.site.label}</span>}
    </>
  );
  if (person && link) {
    return (
      <a
        href={person.site.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`group/owner inline-flex min-h-11 items-center gap-2.5 ${className}`}
      >
        {body}
        <ArrowUpRight size={14} {...iconProps} aria-hidden="true" className="text-muted-foreground transition-transform duration-150 group-hover/owner:-translate-y-px group-hover/owner:translate-x-px" />
      </a>
    );
  }
  return <span className={`inline-flex items-center gap-2.5 ${className}`}>{body}</span>;
}
