/**
 * Prices on the English site, in US dollars. One place to change them.
 *
 * Set from US market research (Dec 2026): Upwork puts a small-business website at
 * $1,500 to $5,000 and freelancers at $500 to $5,000+ (WP Engine); Czech contractors bill
 * roughly $32 to $100 an hour (index.dev). These start at the low end on purpose, while the
 * site has no US references yet. The owner chose the low tier (Dec 13 2026): compete with
 * Fiverr on price while there are no US references.
 */
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export const enPricing = {
  website: 800,
  mobileApp: 2500,
  /** Internal tools and custom systems: quoted per project. */
  custom: null as number | null,
  hourly: 30,
};
