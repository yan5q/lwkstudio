# Lowkey Studio: how the site applies the brand manual

Source of truth: *Lowkey Studio — Brand Manual v3* (PDF, owners have it). This file is the
web summary every page follows. "Quiet frame. Warm light."

## Who we are (copy facts)
- **Lowkey Studio** (lwkstudio.com), Prague. Designs and builds websites, web apps, mobile apps
  and automations for small businesses. Studio lockup reads "lwk studio".
- Two equal managing directors (jednatelé): **Denis Řezníček** (web, web apps, automation,
  backend; own site reznicek.xyz) and **Ondřej Jansa** (UI/UX design, frontend, AI/ML tools;
  own site jansa.dev). They founded the studio together and keep their own sites.
- Facts, people and contacts: `src/data/site.ts` (company email and Ondřej's phone are
  PLACEHOLDERS, always read them from there, never hard-code).
- Never use Denis's photo (or anyone's portrait). Use monogram avatars (`MonogramTile`).
- Czech is primary, English under /en for home, about, projects, services, contact, blog.
- Czech addresses clients with **vykání** ("vy"), everywhere.

## Voice (manual 05.4)
Talk like the work, not like an agency. Short, concrete, honest. Price up front.
- WE SAY: „Web do tří týdnů. Cenu víte předem." „Tohle vám přivede víc zákazníků." „Nevíme? Zjistíme to a ozveme se."
- NOT: „Komplexní digitální řešení na míru." „Zvýšíme vaši online konverzi." „Váš požadavek byl přijat ke zpracování."
- No invented numbers, clients, quotes or results. Keep existing texts that still fit; rewrite
  "I/me" (já) into "we/us" (my) where it is now about the studio.

## Colour
Tokens live in `src/index.css`. Use Tailwind token classes, never raw hex in pages:
`bg-background` (Paper #EDEAE4 / Charcoal in dark), `bg-card`/`bg-surface` (#F7F5F0),
`text-foreground`, `text-muted-foreground` (Stone), `border-border`/`border-line`,
`text-accent-text` (Tomato Deep #B83218 on light, Tomato on dark: links, labels, numbers).
Accents (shared in both modes): `tomato` web · `apricot` brand · `bubblegum` content ·
`butter` care · `pool` automations · `cobalt` apps. Classes: `bg-tomato`, `text-cobalt`,
`bg-tile-<accent>` (tile with correct ink).
- Proportions: Paper ~58%, Charcoal ~22%, Blinds ~12%, the page's **lead accent ~6%**, others ~2%.
  Each page has ONE lead accent (set `style={{"--lead": "var(--cobalt)"}}` on the page root if not tomato);
  other accents only as small tags, rebus inserts, avatars.
- Bright accent text on Paper is forbidden (fails contrast). Accent backgrounds carry Charcoal text;
  Cobalt carries Paper text.
- Light mode first; dark mode (`.dark`) is an equal twin, test both.

## Type
- **Unbounded** (`font-display`, h1/h2/h3 by default): headlines only, sentence case or lowercase,
  never body, never below 24px. Classes: `.t-display`, `.t-h1`, `.t-h2`, `.t-h3`.
- **Funnel Sans** (default body): 17–20px, line-height 1.5. 400 read, 500 UI, 700 emphasis.
- **Martian Mono** (`font-mono`, `.label`): uppercase, small, for labels, numbers, dates, prices.
  Section eyebrows: `<Eyebrow n="01">Služby</Eyebrow>`. Nav text is never mono.
- Overlap (04.4): display lines can drop to line-height .8 so they touch (`.t-overlap`). One per
  view max, every word still readable, never on body text or anything clickable.

## Graphic language (components in `src/components/brand.tsx`)
- `<Blinds/>`: warm light through blinds. Full-bleed backgrounds, card fronts, section breaks,
  fading into Paper/Charcoal. Never inside letters or the logo. Counts as light, not an accent.
- `<Rebus fill="cobalt" icon="cursor"/>`: cap-height inserts inside a display sentence. 2–3 per line
  max, never two identical side by side, one per paragraph in body text, never replaces a needed word.
- Sentence filter (04.3): a filter or form written as one sentence whose fields are accent chips
  (square, one accent each, service tile on the left, chevron on the right, 160ms crossfade).
  Use for the projects filter and the contact brief. Never in the nav.
- Buttons: `<SplitButton>` primary (one per view), `<TicksButton>` secondary next to it,
  `<IndexLink n={1}>` for lists/footers. Square corners. No pills (only rebus pills go round).
- `<Tile accent icon/>` service tiles, `<Tag accent>` small mono tags, `<Fade/>` wordmark pattern.
- Logos: `<Logo variant="wordmark|lockupA|lockupB|monogram"/>` and `<MonogramTile/>` from
  `src/components/Logo.tsx`. Never retype the logo in a font, never stretch, rotate, outline,
  recolour off-palette or put a gradient in it.
- Icons: lucide, drawn with `iconProps` (2px stroke, square caps), one colour, 24px grid. Kit:
  arrow ↗, asterisk, code <>, globe, cursor, sparkle.

## Layout
12 columns, 24px gutters, 1440px max (`container` from brand.tsx). Generous margins: Paper is a
feature, not empty space. Spacing on the 8px base: 8, 16, 24, 40, 64, 104, 168. Square corners for
cards, images and buttons, with 1px lines. Reserve space for images/fonts (no layout shift);
numbers that change use `tabular-nums`. Navbar is fixed and floats over the top ~110px on desktop:
give page heroes enough top padding (≈ pt-36 lg:pt-44). Phones get a bottom dock (body already
has bottom padding).

## Motion (04.11, 04.12)
- `--ease-out: cubic-bezier(.23,1,.32,1)` default, `--ease-in-out`, `--ease-drawer`. Never ease-in.
- Press 100–160ms scale(.97) on pointer-down; tooltip 125–200ms; dropdown 150–250ms (exit faster);
  modal/drawer 200–500ms from the centre/trigger; list stagger 30–80ms (≤300ms total);
  hero entrance 100–150ms steps. Everyday UI under 300ms.
- Transition transform and opacity only, never `all`, no width/top animations. Enter from
  scale(.95)+opacity 0, never scale(0). Popovers grow from their trigger. Hover only inside
  `@media (hover:hover) and (pointer:fine)`. Never block input. Reduced motion → short fade.

## 3D scenes
Keep every existing three.js scene (src/components/three/*). They read colours from CSS variables
(--background, --card, --foreground, --accent, ...) so most recolour automatically; replace any
remaining hard-coded hex with brand colours (Paper/Charcoal/Surface/Line + accents, Blinds-like
warm light for highlights), use the brand fonts in canvas text (Unbounded for big titles, Funnel
Sans for UI text, Martian Mono for labels), square corners on drawn cards, and check light + dark.
