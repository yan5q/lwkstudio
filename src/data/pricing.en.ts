/**
 * Prices on the English site, in US dollars. One place to change them.
 *
 * About twice the Czech price list, still at the low end of what US small businesses pay
 * (Upwork: $1,500 to $5,000 for a small-business website). The owner set the website price
 * and asked for the rest to step up from it (Dec 26 2026).
 */
import { KINDS, typical, type Kind } from "@/lib/estimate";

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export const enPricing = {
  website: 799,
  onlineStore: 1899,
  mobileApp: 2499,
  /** Internal tools, web apps and automations: the smallest first version. */
  custom: 2999,
  /** Changes, fixes and maintenance. */
  hourly: 45,
};

/** Starting price per kind of work, as the contact page groups it. */
export const enFrom: Record<Kind, number> = {
  web: enPricing.website,
  eshop: enPricing.onlineStore,
  app: enPricing.mobileApp,
  system: enPricing.custom,
};

/** What a usual smaller project comes to: the same step above the starting price as in the Czech calculator. */
export const enTypical = (kind: Kind) => {
  const base = KINDS.find((k) => k.id === kind)!.base;
  const r = typical(kind);
  const scale = (n: number) => Math.round(((n / base) * enFrom[kind]) / 100) * 100;
  return { low: scale(r.low), high: scale(r.high) };
};
