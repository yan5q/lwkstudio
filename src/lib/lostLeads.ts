// "Kolik vás stojí starý web": a rough estimate of the inquiries an old website loses.
//
// It is an estimate, and the page says so. The only inputs are the visitor's own numbers
// (traffic, inquiries, order value, close rate) and the problems they tick. Each problem
// carries a low and a high guess of how many more visitors would send an inquiry once it
// is fixed. These are the studio's working assumptions from practice, not measured statistics,
// and the page lists them under "Jak to počítám".

export interface Problem {
  id: string;
  label: string;
  hint: string;
  /** relative lift in inquiries once fixed: [low, high], 0.1 = +10 % */
  lift: [number, number];
}

export const PROBLEMS: Problem[] = [
  { id: "mobile", label: "Na mobilu se špatně ovládá", hint: "Drobný text, tlačítka vedle sebe, musí se přibližovat.", lift: [0.1, 0.25] },
  { id: "slow", label: "Načítá se pomalu", hint: "Na telefonu trvá déle než 3 sekundy, než něco uvidíte.", lift: [0.05, 0.15] },
  { id: "cta", label: "Není jasné, jak se ozvat", hint: "Kontakt je schovaný, chybí formulář nebo telefon na první pohled.", lift: [0.1, 0.3] },
  { id: "dated", label: "Vypadá zastarale", hint: "Design z doby před deseti lety, staré fotky, neaktuální info.", lift: [0.05, 0.15] },
  { id: "trust", label: "Chybí reference a ceny", hint: "Návštěvník nevidí, co jste udělali a kolik to zhruba stojí.", lift: [0.05, 0.15] },
];

export interface LeadInputs {
  visitors: number;
  inquiries: number;
  orderValue: number;
  /** share of inquiries that become an order, 0..1 */
  closeRate: number;
  problems: string[];
}

export interface LeadEstimate {
  /** current share of visitors who send an inquiry */
  conversion: number;
  /** extra inquiries per month a fixed site would bring, [low, high] */
  extraInquiries: [number, number];
  /** extra revenue per year, [low, high] */
  yearlyRevenue: [number, number];
  /** share of possible inquiries the site loses today (for the 3D scene), at the midpoint */
  lostShare: number;
  /** true when the improved rate hit the ceiling below */
  capped: boolean;
}

/** Above this share of visitors sending an inquiry, gains are not believable for a small-business site. */
export const CONVERSION_CEILING = 0.08;
/** All fixes together never more than double the inquiries. */
export const MAX_MULTIPLIER = 2;

export function estimateLostLeads(i: LeadInputs): LeadEstimate {
  const visitors = Math.max(0, i.visitors);
  const inquiries = Math.max(0, Math.min(i.inquiries, visitors));
  const conversion = visitors ? inquiries / visitors : 0;
  const chosen = PROBLEMS.filter((p) => i.problems.includes(p.id));
  const mult = (k: 0 | 1) => Math.min(MAX_MULTIPLIER, chosen.reduce((m, p) => m * (1 + p.lift[k]), 1));
  // an improved rate is never pushed above the ceiling (or above today's rate, if that is higher)
  const ceiling = Math.max(conversion, CONVERSION_CEILING);
  let capped = false;
  const extra = (k: 0 | 1) => {
    const raw = conversion * mult(k);
    if (raw > ceiling) capped = true;
    return Math.max(0, Math.min(raw, ceiling) - conversion) * visitors;
  };
  const extraInquiries: [number, number] = [extra(0), extra(1)];
  const perInquiry = Math.max(0, i.orderValue) * Math.min(1, Math.max(0, i.closeRate));
  const yearlyRevenue: [number, number] = [extraInquiries[0] * perInquiry * 12, extraInquiries[1] * perInquiry * 12];
  const mid = (extraInquiries[0] + extraInquiries[1]) / 2;
  return {
    conversion,
    extraInquiries,
    yearlyRevenue,
    lostShare: inquiries + mid > 0 ? mid / (inquiries + mid) : 0,
    capped,
  };
}

const nf = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 });

/** Rounds money to something that does not pretend to be precise: 137 420 → 140 000. */
export const roundMoney = (n: number) => {
  if (n < 1000) return Math.round(n / 100) * 100;
  const mag = 10 ** Math.max(3, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / mag) * mag;
};

export const formatKc = (n: number) => `${nf.format(roundMoney(n))} Kč`;
export const formatRange = (lo: number, hi: number, fmt: (n: number) => string) =>
  fmt(lo) === fmt(hi) ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
const nf1 = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });
export const formatCount = (n: number) => (n > 0 && n < 3 ? nf1.format(n) : nf.format(Math.round(n)));
