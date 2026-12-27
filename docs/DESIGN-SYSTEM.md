# DevTech Website — Design System

> Status: **implemented** (Phase 3 as requested on 2026-12-05 — roadmap "Phase 4 · Frontend foundation & design
> system", brought forward; see ARCHITECTURE §18). Live preview: `/az/styleguide` and `/en/styleguide`.

The design language is **quiet, editorial and brand-led**: the deep forest green of the official logo frames the
page (header, hero, footer), warm cream surfaces carry the content, and the mint of the "Tech" wordmark is the only
accent — used sparingly, on dark surfaces. Typography pairs a soft, high-contrast serif for headings with a clean
grotesk for text. No gradients-for-the-sake-of-it, no glassmorphism, no stock imagery.

Source files:

| What | Where |
|---|---|
| Tokens (single source of truth) | `frontend/src/styles/tokens.css` |
| Global base styles | `frontend/src/app/globals.css` |
| Fonts | `frontend/src/app/fonts.ts` |
| UI primitives | `frontend/src/components/ui/` |
| Layout components | `frontend/src/components/layout/` |
| Section order, anchors, nav placement | `frontend/src/config/sections.ts` |
| UI text (AZ/EN) | `frontend/messages/az.json`, `frontend/messages/en.json` |

---

## 1. Brand

- The **official logo** (`public/brand/devtech-logo.jpeg`) is used unmodified through `<Logo>`. Its near-black
  background is part of the artwork, so it is placed only on the **dark brand surface**, whose colour
  (`forest-950 #05120c`) matches the logo background. A circular CSS crop follows the logo's own ring; the file is
  never edited, recoloured, traced or redrawn (ARCHITECTURE §15).
- The logo colours were **sampled** from the file to derive the palette: background → `forest-950`, "Dev" →
  `cream-*`, "Tech" → `mint-400`.
- An official vector / transparent logo would allow use on light surfaces; until DevTech supplies one, light
  surfaces carry no logo.

## 2. Colour tokens

Two layers. **Components use only layer 2.**

### Layer 1 — palette (`@theme`)

Tailwind's default palette is removed (`--color-*: initial`), so only DevTech colours can be used.

| Ramp | Tokens | Role |
|---|---|---|
| `forest` | 50 – 950 | Primary brand green; 950 = logo background |
| `mint` | 300, 400, 500 | Accent from the "Tech" wordmark — **dark surfaces only** (too light on cream) |
| `cream` | 50 – 300, `cream-ink`, `cream-ink-muted` | Warm light surfaces; text colours on dark surfaces |
| `ink` | 200 – 900 | Warm, green-tinted neutrals for text and lines on light surfaces |
| `red` | 50, 300, 700, 950 | Errors only |

### Layer 2 — semantic roles

Defined twice: on `:root` / `.surface-light` and on `.surface-dark`. Adding `surface-dark` to any element switches
everything inside it to the dark brand surface — no per-component dark variants.

| Utility (example) | Role | Light | Dark |
|---|---|---|---|
| `bg-canvas` | Page background | cream-50 | forest-950 |
| `bg-canvas-subtle` | Alternating section background | cream-100 | forest-900 |
| `bg-surface` | Cards, dialogs, inputs | white | forest-900 |
| `bg-surface-muted` | Hover fills, segmented controls | cream-100 | forest-800 |
| `text-fg` | Primary text | ink-900 | cream-ink |
| `text-fg-muted` | Secondary text | ink-600 | cream-ink-muted |
| `text-fg-subtle` | Meta text, placeholders | ink-500 | forest-300 |
| `border-line` | Decorative dividers, card borders | ink-200 | cream 12 % |
| `border-line-strong` | Form-control borders | ink-500 | forest-400 |
| `bg-primary` / `text-on-primary` | Primary button | forest-700 / cream-50 | mint-400 / forest-950 |
| `text-accent` | Links, active nav, icons | forest-600 | mint-400 |
| `bg-accent-soft` / `text-on-accent-soft` | Brand badges, avatar initials | forest-100 / forest-700 | forest-800 / mint-300 |
| `outline-focus` | Focus indicator | forest-600 | mint-400 |
| `text-danger`, `bg-danger-soft` | Errors | red-700, red-50 | red-300, red-950 |

### Contrast (enforced)

`src/styles/tokens.test.ts` parses `tokens.css` and asserts every text/background pair on **both** surfaces:
text ≥ **4.5 : 1** (WCAG 1.4.3 AA), form-control borders and focus indicator ≥ **3 : 1** (WCAG 1.4.11). The style
guide shows the computed ratios. Lowest current values: light `fg-subtle` on cream-50 ≈ 4.9, dark `line-strong` on
forest-900 ≈ 4.7. Changing a token that breaks a pair fails the test suite.

## 3. Typography

| Family | Use | Why |
|---|---|---|
| **Archivo** (variable, `wdth` axis 62–125%) | Headings, display, large numbers | One family with a very wide and a very narrow cut (`.wide`, `.narrow`); the change of width is the site's typographic gesture |
| **Onest** (variable) | Body, UI, labels | Neutral, very legible grotesk |

Both were chosen **after checking glyph coverage for every Azerbaijani letter** (ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü).
Rejected: Manrope (no `Ə`), Bricolage Grotesque (no `ə`). Fonts load through `next/font/google` with the `latin` +
`latin-ext` subsets: files are downloaded **at build time** and served from this site (no runtime request to Google,
correct `unicode-range`, metric-matched fallbacks to avoid layout shift). Consequence: `next build` needs network
access to Google Fonts.

Fluid scale (360 px → 1280 px), utilities `text-*`:

| Token | Size | Line height | Tracking | Use |
|---|---|---|---|---|
| `display` | 42 → 80 px | 1.04 | −0.025em | Hero, 404 |
| `h1` | 36 → 60 px | 1.08 | −0.02em | Page title |
| `h2` | 30 → 44 px | 1.14 | −0.015em | Section headings |
| `h3` | 22 → 28 px | 1.25 | — | Card titles, dialog titles |
| `h4` | 18 px | 1.4 | — | Accordion questions, small headings (Onest 600) |
| `lead` | 17 → 20 px | 1.6 | — | Section intros |
| base | 16 px | Tailwind default | — | Body |
| `eyebrow` | 13 px | 1.3 | 0.14em, uppercase | Section eyebrows |

Headings use `text-wrap: balance` and `overflow-wrap: break-word`, so long Azerbaijani words never overflow at 320 px.

## 4. Spacing, layout, shape, depth, motion

| Token | Value | Use |
|---|---|---|
| Tailwind spacing | 4 px base (`p-4` = 16 px) | Everything inside components |
| `--spacing-section` | 72 → 128 px (fluid) | Vertical padding of every section (`py-(--spacing-section)`) |
| `--spacing-gutter` | 20 → 40 px (fluid) | Horizontal page padding |
| `--container-content` | 1200 px | Page width (UX-WIREFRAMES §14.1) |
| `--container-prose` | 720 px | FAQ, dialogs |
| `--container-narrow` | 640 px | 404, narrow forms |
| `--header-h` | 64 px (< lg), 72 px (≥ lg) | Sticky header; also `scroll-padding-top`, so anchors land below it |
| `radius-sm / md / lg / xl / 2xl / full` | 6 / 10 / 16 / 24 / 32 px / pill | Inputs `md`, cards `xl`, dialogs `2xl`, buttons and badges `full` |
| `shadow-xs / sm / md / lg` | Forest-tinted, soft | Cards `xs` (→ `md` on hover), dialogs `lg` |
| `--duration-fast / base / slow` | 150 / 250 / 450 ms | Hover, disclosure, larger transitions |
| `--ease-out-soft` | `cubic-bezier(.22,1,.36,1)` | All transitions |

Breakpoints are Tailwind's defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280) exactly as in UX-WIREFRAMES §14.1.
Under `prefers-reduced-motion: reduce` every transition, animation and smooth scroll becomes instant.

## 5. Components

### UI primitives (`components/ui/`)

| Component | Notes |
|---|---|
| `Button` (client) + `buttonClasses()` | `primary` / `secondary` / `ghost`; `md` (44 px) / `lg` (52 px) — both meet the 44 px touch target. `loading` keeps focus, sets `aria-busy`, ignores clicks. `buttonClasses()` styles links as buttons (usable from server components). |
| `Container` | Centred column: `content` / `prose` / `narrow` |
| `Section`, `Eyebrow` | Section frame: eyebrow → h2 (or h1) → intro → content → CTA; the `<section>` is a region named by its heading; `surface` = `light` / `subtle` / `dark` |
| `Card`, `CardMedia`, `CardBody`, `CardTitle`, `CardFooter` | Fixed media ratios (16:9, 1:1, 4:3) to prevent layout shift; without an image, `CardMedia` shows a quiet brand pattern — never stock imagery. The card is not clickable as a whole; actions are real links/buttons. |
| `Badge` | `neutral` / `brand` / `outline`; always text (colour never the only signal) |
| `TextField`, `TextArea` (client) | Label, hint, error wired via `aria-describedby` + `aria-invalid`; required `*` is visual, the `required` attribute is announced; optional label; character counter (not a live region) |
| `Alert` | `info` / `success` → `role="status"`; `error` → `role="alert"` |
| `EmptyState` | Empty sections and "section unavailable" (INFORMATION-ARCHITECTURE §6) |
| `Accordion` (client) | FAQ: buttons inside headings, `aria-expanded` / `aria-controls`, several open at once, closed panels `hidden` |
| `Tabs` (client) | WAI-ARIA tabs, automatic activation, roving tabindex, ←/→/Home/End with wrap; segmented-control look, full width on mobile |
| `Dialog` (client) | Native `<dialog>` + `showModal()`: inert background, focus trap, Esc, focus return, backdrop click; full screen on mobile, centred ≤ 720 px from `sm` |
| `Avatar` | Photo, or initials (Azerbaijani-aware upper-casing) on a brand tint — never a generated face; decorative (`aria-hidden`) |
| `Icon`, `Spinner`, `VisuallyHidden` | Decorative stroke icons (always paired with text) |

### Layout (`components/layout/`)

| Component | Notes |
|---|---|
| `PageShell` | Skip link → header → `<main id="main">` → footer; on the landing page enables anchor navigation and active-section tracking |
| `SkipLink` | First focusable element, visible on focus |
| `Header` (client) | Dark brand surface, sticky. ≥ lg: logo · 7 links (short labels, `navShort.*`) with active underline · AZ\|EN · Contact button. < lg: logo · AZ\|EN · menu button |
| `MobileMenu` (client) | Full-screen modal `<dialog>`: all 10 sections, Contact button, AZ\|EN; closes on link choice, Esc or ✕, focus returns to the menu button |
| `LanguageSwitcher` (client) | Always visible; the other language is a real link with `hreflang`/`lang`; carries the current `#section` (ARCHITECTURE §5) |
| `ActiveSection` (client) | One `IntersectionObserver`; updates the active link and the URL hash via `history.replaceState` |
| `Footer` | Brand · 8 section links · contact; © year + AZ\|EN. **No social links** until DevTech supplies official ones |
| `Logo` | Official file, unmodified (see §1) |

## 6. Bilingual interface

- Routes `/az` and `/en` (next-intl, `localePrefix: "always"`); `/` redirects by `Accept-Language`, fallback `az`
  (`src/proxy.ts`).
- All UI text is in `messages/{az,en}.json` with **typed keys** (`src/global.d.ts`); a test fails if the two files
  differ in keys or ICU placeholders, or if a message is empty.
- Enum labels for every backend code (`level`, `projectStatus`, `personCategory`, `storyCategory`, `activityType`,
  `partnerTier`) and form error messages for the backend's `<field>.<reason>` codes are already in the messages, so
  the sections phase only maps API data.
- Layouts tolerate the longer of AZ/EN: no fixed-height text boxes, headings wrap, header labels have short forms.

## 7. Accessibility (WCAG 2.1 AA baseline)

- Contrast enforced on tokens (§2). One focus style everywhere: 2 px `--focus` outline, 3 px offset.
- Landmarks: `header`, `nav` (each named: main, mobile, footer, language), `main`, `footer`; one `h1` per page.
- Keyboard: every control reachable; dialogs and the mobile menu trap focus and restore it.
- Touch targets ≥ 44 × 44 px (buttons, nav links, switcher, menu, accordion, tabs).
- `<html lang>` follows the URL; language links carry `lang` + `hreflang`.
- Tests run **axe-core** (WCAG 2.0/2.1 A + AA rules) on primitives, forms, accordion, tabs, open dialog, header
  and footer. Colour contrast is excluded in jsdom (no CSS engine) and covered by the token tests instead. A
  full in-browser audit (axe + Lighthouse) is Phase 6.

## 8. The site today (redesign, December 2026)

**Idea.** The hero is the one place with an effect: the community's lights write what it does. Everything below it is
plain and specific: real photos, real names, one line per item. The page goes from dark (home, about, paths, projects)
through blue (`surface-hour`, events) to light (`surface-ice`, people; `surface-light`, ranking, partners, FAQ) and back
to dark (join, footer).

### 8.1 The lights (`lib/lights/`, `components/lights/`)

- One canvas (`LightWorld`) draws one light per member and ignores the pointer events of the page. The lights gather in
  the element with `data-lights="words"`; `data-word` says which word they write. They exist only in the hero.
- They write one word after another (`HeroWords`): ÖYRƏN, QUR, PARLA. The words live in the message files (`hero.words`)
  and can be changed freely: the engine finds the places for the lights inside the letters itself, and `stretchFor` picks
  a wide or narrow cut so every word fills the same width.
- The number of lights is the real member count, but no text states it, so nothing has to be edited as DevTech grows.
  If the member list cannot be loaded, the letters are simply bright.
- `LightsToggle` ("İşıqları dayandır") and `prefers-reduced-motion` both set `data-still` on `<html>`: the lights stand in
  place. The engine loads after the page is usable, and everything it draws is decoration.

### 8.2 Lumi (`components/mascot/Lumi.tsx`)

`public/mascot/lumi.png`, vector master in `docs/brand/`. Lumi only stands where a layout keeps room, never on content:
hero, FAQ, sign-up, log-in, 404. With `lines` it is a button that says the next line. Lumi does not move by itself.

### 8.3 Sections (`components/sections/`, `styles/landing.css`)

- **About**: a photo and four short paragraphs that say what happens here and link to the section about it. The owner's full
  text (who, mission, vision, fields, values) is its own page, `/haqqimizda` (`styles/about.css`).
- **Paths**: one row per direction with what it is, its technologies, its mentor and its WhatsApp group. Everything is
  visible without hovering. Links and mentors: `config/directions.ts`; names come from the team list.
- **Projects**: names on the left, the chosen project on the right (`Tabs`), so the section keeps its size.
- **Events**: one short line per event, five at most until "Show all"; the story and photos open in a dialog.
- **Team** (`TeamSlices`): slanted slices, one person open at a time, the lead first; stacked rows on a phone. The owner
  chose this over a plain portrait grid (December 2026), so keep it. **Speakers**: a directory.
- **Ranking**: places with search; a field gets its own board once somebody has earned points in it.
- **FAQ**: an accordion. **Contact**: how to join, a photo, and the form.

### 8.4 Account pages (`styles/account.css`)

- `MemberPass`: the member's card. Used on `/profil` and `/uzv/[no]`.
- `AttendanceLine`: the lessons and events a member attended, one row each. Lessons are their positive point awards,
  grouped by day; events are the certificates they claimed with an event code. Built by `lib/members/attendance.ts`.
- Certificate: `sertifikat/[id]/certificate.ts` builds one SVG string for the page, the PNG and the PDF.
- Sign-up takes any email address. The database trigger `handle_new_user` gives the account its `members` row: a student
  who is already on the leaderboard keeps their row (number, points, field) when **both** the email and the name match it;
  letter case, word order and Azerbaijani letters typed on an English keyboard do not matter (`name_words`). Anyone else
  gets a new row.

### 8.5 What we do not do

The owner calls these "AI slop", and they were removed on purpose. Do not bring them back:

- glowing dots, particles outside the hero, blurred colour blobs, gradient sheen, cut 45° corners;
- drawn illustrations of projects, giant slogan words, three-step explanations of the obvious;
- things that float or pulse without a reason, content that appears only on hover;
- slogans ("we don't just learn, we create"), value lists, em dashes in interface texts. Say what happens, with names,
  dates and places.

Only buttons carry the logo's slant. A list that can grow stays at one short line per item.

### 8.6 Rules worth remembering

- Format dates with `lib/format.ts` and sort names with `lib/az-sort.ts`. Some browsers have no Azerbaijani date or
  alphabet data, so `Intl` and `localeCompare(…, "az")` give different results on the server and in the browser.
- `<html data-scroll-behavior="smooth">` must stay: without it a change of page scrolls to the bottom.

## 9. Style guide page

`/{locale}/styleguide` shows the brand surfaces, palette (read live from `tokens.css`), contrast table, type scale,
spacing/radii/shadows, buttons on light and dark, badges, cards, form states (with a demo submit — nothing is sent),
alerts and empty states, accordion and tabs, dialog and avatars. All demo text is labelled as a sample.
It is **not linked** from the site, has `robots: noindex, nofollow`, and will be kept out of the sitemap.
Whether it stays reachable in production is decided in Phase 7.

## 10. Rules for contributors

1. Use semantic utilities (`bg-canvas`, `text-fg-muted`, `bg-primary`…), never palette colours, inside components.
   Palette colours are for the token file and rare brand moments.
2. Put a block on the dark brand surface with `surface-dark`; never hand-pick dark colours.
3. Tailwind only generates classes it can find **verbatim** — never build class names with template strings.
4. When a component's own classes set `display` (e.g. buttons are `inline-flex`), control visibility on a wrapper
   element; `hidden` on the same element loses to `inline-flex`.
5. New UI text goes into **both** message files.
6. No invented content: images, people, numbers and links come from the API or from DevTech.
