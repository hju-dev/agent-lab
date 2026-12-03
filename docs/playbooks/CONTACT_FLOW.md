# Contact Flow: the standard contact form for Henry's sites

Read this whole file before changing anything. It is written for a Claude Code session
working in ONE site's repo. It tells you what to build, what must not change, and how to
know you are done. Owner: Henry James Underwood. First built on hju.dev, Nov 2026.

This file covers the form. For the whole contact page around it (layout, the particle mark,
the intro, direct links and the collapsible FAQ), read `plans/CONTACT_PAGE.md` too.

> **Paths changed on 2026-11-16 (the move to Next.js).** The reference files named below are the old static-site
> paths. The live code is now:
>
> | Was | Now (in `C:\Users\h\HJU.dev`) |
> |---|---|
> | `contact-flow-config.js` | `src/lib/contact-flow-config.js` (unchanged; still read by the page and the server) |
> | `contact-flow.js` (vanilla engine) | `src/components/ContactFlow.tsx` (a React client component; same behavior) |
> | `contact.html` | `src/app/(inner)/contact/page.tsx` (page) + `src/components/ContactMarkEffects.tsx` (the mark's tilt and particles) |
> | `style.css` blocks | `src/app/globals.css`, same block names ("CONTACT MARK", "CONTACT FLOW", "FAQ (contact page)") |
> | `api/contact.js`, `api/_lib/contact.js` | `src/app/api/contact/route.ts` -> `src/server/contact-handler.js` + `src/server/contact.js` |
> | `privacy.html` | `src/app/(inner)/privacy/page.tsx` |
> | `tests/contact.test.js` | unchanged |
> | `dashboard/db/*.sql` | the dashboard now lives in this app; the `enquiries` table and the insert-only `enquiry_writer` role are described at the top of `src/server/contact-handler.js` |
>
> Live example: https://hju-dev.vercel.app/contact

## 1. What it is

A contact form that asks one question per screen inside a single card:

- **Top bar:** the site's small mark on the left, a step counter ("2 / 5") on the right,
  a thin progress line under both.
- **Body:** one question (a heading), an optional hint, then tap-to-select chips or text fields.
- **Buttons:** Back (hidden on step 1) and Continue. On the last step Continue reads "Send request".
- **Color shift:** from a chosen step on (normally the second-to-last), the card switches to a
  second palette, so the visitor feels the end coming. The thank-you screen keeps that palette.
- **Thank-you screen:** "Thanks, {name}." plus Copy my details, Back to home, Start again.

It replaces any plain name/email/message form. Direct links (email, LINE, phone) stay on the
page as a small secondary line under the card.

## 2. Reference implementation (read these, do not guess)

All on this machine, in `C:\Users\h\HJU.dev`:

| File | What it is |
|---|---|
| `contact-flow-config.js` | The config: steps, fields, options, wording, `shiftAt`. One source for page AND server. |
| `contact-flow.js` | The engine (vanilla JS): draws the card from the config, validation, focus, send, thank-you. |
| `style.css`, block "CONTACT FLOW" | All styles. Colors come from `--cf-*` variables; `[data-phase="b"]` swaps them. |
| `api/contact.js`, `api/_lib/contact.js` | The endpoint: same-origin, validate against the config, rate limit, store, email. |
| `tests/contact.test.js` | The checks every install must pass, including the leak test. |
| `dashboard/db/schema.sql` (`enquiries`), `dashboard/db/enquiry-writer-role.sql` | Table and the insert-only login. |
| `privacy.html`, "the contact form" | The disclosure wording to adapt. |

Live example: https://hju-dev.vercel.app/contact.html

## 3. The config format

```js
{
  site: 'site-id',            // short id stored with each enquiry
  endpoint: '/api/contact',
  fallbackEmail: 'owner@example.com',   // shown if sending fails
  homeHref: '/',
  mark: '//',                 // text mark, OR use markImage (see section 5)
  shiftAt: 4,                 // 1-based step where the second palette starts
  steps: [
    { title: 'Question?', hint: 'optional line under the title',
      fields: [
        { id: 'needs', type: 'multi',  label: 'Short label', hint: 'Select all that apply', required: true,
          options: [{ id: 'web', label: 'Web development', icon: 'code' }] },
        { id: 'when',  type: 'single', label: 'Timeline', required: true, options: [...] },
        { id: 'notes', type: 'textarea', label: '...', required: true, max: 1000 },
        { id: 'name',  type: 'text',  label: 'Name',  required: true, max: 80, autocomplete: 'name' },
        { id: 'email', type: 'email', label: 'Email', required: true, max: 200, autocomplete: 'email' },
        { id: 'link',  type: 'url',   label: '...', max: 200 },
      ] },
  ],
  text: { back, next, send, sending, required, badEmail, badUrl, failed, rateLimited,
          doneTitle: 'Thanks, {name}.', doneText, copy, copied, home, again },
}
```

Rules for the config:

- Field types are exactly: `multi`, `single`, `text`, `textarea`, `email`, `url`.
- `label` is the plain-words name of the answer. It is what the owner sees in the email and the
  admin list ("Timeline: Within a month"), so write it for the owner, not the visitor.
- Option `id`s are permanent. Change a label freely; never reuse an id for a new meaning.
- The last step always collects `name` and `email` (ids exactly `name`, `email`), plus an
  optional `chat` field where the site's audience uses LINE or WhatsApp.
- 4 to 6 steps. One idea per step. An optional step says "Optional" in its hint.
- `shiftAt` = second-to-last step unless there is a reason.
- Icons (first step only, optional) come from the engine's `ICONS` table: code, refresh, chat,
  wrench, dots, calendar, heart, user, users, box, question, star. Add a new line icon there
  if needed (24 x 24, stroke only). **No emojis anywhere, ever.**
- Wording must match the site's existing voice and terms. Take option names from the site's
  own pages (its menu, programs, services). Do not invent services the site does not offer.
- Bilingual sites: every string in the config goes through the site's translation system
  (section 6). Thai and English are both required before shipping.

## 4. Behavior that must not change

Port these exactly, whatever the framework:

1. **Real form controls.** Chips are `<label>` + a visually hidden real `<input type="checkbox|radio">`
   inside a `<fieldset>` with a `<legend>`. Text fields have real `<label for>`. No div-buttons.
2. **Focus.** After Continue or Back, focus moves to the new question's heading (`tabindex="-1"`).
   On a validation error, focus moves to the first field that needs fixing and the message is
   in a `role="alert"` element. Enter in a text field means Continue.
3. **Progress.** The bar is `role="progressbar"` with `aria-valuetext="Step 2 of 5"`. The visible
   counter is `aria-hidden`.
4. **State.** Answers live in memory only. Nothing in localStorage, cookies or the URL. Going
   Back keeps answers. An optional single choice can be un-picked by picking it again.
5. **Sending.** One POST of `{ answers, website }` as JSON to the site's own endpoint. `website`
   is the honeypot: an off-screen text input real visitors never reach.
6. **Failure.** If the send fails, the visitor stays on the last step, keeps their answers, and
   sees a message with the fallback email as a link. 429 gets its own message.
7. **Motion.** CSS transitions only, all switched off under `prefers-reduced-motion: reduce`.
8. **Sizes.** Chips and buttons are at least 44px tall. Body text contrast at least 4.5:1 in
   BOTH palettes; check the dim hint color too.
9. **No JavaScript:** the mount shows a short line with the email address instead.

## 5. Making it the site's own

- **Colors.** Set the `--cf-*` variables from the site's real tokens (never hard-code new
  colors beside existing tokens). Palette A = the site's normal card surface. Palette B = the
  site's strongest brand surface (often its dark or accent surface). The two must look clearly
  different at a glance.
- **Fonts, radius, button style:** the site's own. The reference's pill chips and 18px card
  radius are defaults, not rules; match what the site already does.
- **The mark** (top-left of the card):
  - hju.dev only: the text `//`.
  - Every other site: a small mark **based on that site's favicon**, 26 to 30px tall. Use the
    favicon image itself if it reads at that size; otherwise a simplified inline SVG of its main
    shape in the palette's accent color. It is decorative: `alt=""` / `aria-hidden="true"`.
- **Step count and questions:** propose them to Henry before building (section 9).

## 6. Next.js / React port

For a Next.js App Router site:

- `src/lib/contact-flow-config.ts`: the config (typed). Import it from BOTH the component and
  the route, exactly like the reference shares one file.
- `src/components/ContactFlow.tsx`: a client component. Port `contact-flow.js` one to one:
  same markup, same class names (`cflow-*`), same rules from section 4. Use `useState` for
  `index`, `answers`, `sending`, `error`, `done`; a `ref` on the heading for focus (focus it in
  an effect when `index` changes, not on first render).
- Styles: copy the "CONTACT FLOW" block into the site's CSS (or a CSS module) and set `--cf-*`.
- `src/app/api/contact/route.ts`: port `api/contact.js` + `api/_lib/contact.js`. Reuse what the
  site already has (its rate-limit helper, its Resend/email helper, its database client, zod)
  instead of adding parallel copies. Keep the order: method, same-origin, validate, honeypot,
  rate limit, store + email, tiny JSON reply.
- With `next-intl` or another i18n system: keep ids and structure in the config, and put every
  visible string in the message files under a `contactFlow` namespace. The server builds the
  owner's email from the default-locale labels.
- Tests: port `tests/contact.test.js` (validation table, honeypot, wrong origin, leak test).

## 7. Server rules (every site)

1. Only POST. Refuse a request whose `Origin` host differs from its `Host`.
2. Validate against the config: unknown fields dropped, option ids must exist, required fields
   present, lengths capped, control characters stripped, one-line fields collapsed to one line
   (this is what stops email header injection).
3. Honeypot filled: answer `200 { ok: true }` and do nothing.
4. Rate limit before any provider call: about 5 per hour per IP and a daily cap, keyed by a
   keyed hash of the IP (never the raw IP). If the limiter is down, refuse (fail closed).
5. **Store** in the site's OWN database, through a login that can only INSERT into the
   enquiries table (see `enquiry-writer-role.sql`). Store `site`, `name`, `email`, `chat`,
   `answers` as a list of `{ label, value }` in plain words, `replied`, `created_at`.
   Client sites never write into Henry's dashboard: their customers' data stays with them.
6. **Email** the owner through Resend, plain text only, `reply_to` = the visitor's email,
   subject `New enquiry (site): Name`.
7. Succeed if store OR email worked; log the reason for a failure, never the content.
8. Replies are `{ ok: true }` or `{ error: code, field? }`. Never echo what was sent, never
   return stored data, and never log message text or email addresses.
9. Staff see enquiries only behind the site's existing admin sign-in, rendered as plain text
   (it is all visitor-typed). Give them "replied" and "delete".
10. Retention: delete enquiries after 12 months unless the client asks for another period.
11. Secrets: env vars only (`CONTACT_DATABASE_URL`, `RESEND_API_KEY`, ...). Henry types them
    into Vercel and `.env` himself. Never ask for a key in chat and never print one.

## 8. Documents to update in the SAME change (required, not optional)

A contact form collects personal data, so the site's written promises change with it:

- **Privacy page:** what is asked, that nothing is sent until the visitor presses send, where it
  is stored, who can read it, the email provider (Resend), the rate-limit note, the retention
  period, and how to ask for deletion. Add the providers to any "where data goes" list. Both
  languages on bilingual sites.
- **Accessibility statement** (if the site has one): mention the form if the statement lists
  what was checked, and only claim what you actually tested.
- **The repo's `CLAUDE.md`:** a "Contact Flow" entry: the files, that the config is the single
  source for page and server, the env vars, the retention rule, and that the privacy page must
  change with any new field or provider.
- **`HANDOFF.md` / session notes** if the repo keeps them, and `.env.example` / `env.example`.
- **Site content used by a chat assistant or `llms.txt`**, if it describes how to get in touch.

## 9. Workflow for a session

1. Read this file, the repo's `CLAUDE.md`, and the site's current contact page and endpoint.
2. Propose to Henry, in plain words: the steps and options (in the site's own wording), the
   `shiftAt` step, the two palettes, the mark, where enquiries are stored and who is emailed.
   Wait for his yes.
3. Work on a feature branch. Never push to the production branch without Henry's explicit yes.
4. Build, then check in a real browser at 390px and 1280px: every step, Back, each validation
   message, the send (stub the endpoint), the failure message, keyboard only, reduced motion.
5. Run the tests, lint and build. Send one clearly marked test enquiry with the real keys.
6. Show Henry screenshots of the first step, the shift step, the last step and the thank-you.
7. **Client sites: Henry shows the client and gets their OK before it goes live.**
8. After going live: confirm one real submission arrives, then delete the test rows.

Done means: all of section 4 holds, the tests pass, a real enquiry was stored and emailed,
section 8's documents are updated, and Henry (and the client) said yes.

---

## Site notes: Big T's Bakery

- Repo `C:\Users\h\bigtsbakery-orders`, branch `master`, Next.js 16 + Neon + Clerk + Resend + zod.
  Live at bigtsbakery.com. Bilingual EN/TH through the site's own `c()` / `data-i18n` system.
- Today `src/app/(marketing)/contact/page.tsx` has no form: a LINE button and a mailto link.
  Keep both as the secondary line under the card. Email helper: `src/lib/email.ts`.
- Catering already has its own request flow and admin screens (`src/app/catering-actions.ts`).
  Do not replace it. If the visitor picks "Catering" here, the thank-you screen may link to the
  catering page; ask Henry whether catering enquiries should go there instead.
- **Mark:** the favicon (`public/favicon.png`, the round Big T's Bakery badge) at 28px.
- **Palette A:** paper `#fbf6ec` card, espresso `#2a1a0f` text, muted `#7a5c44`, line `#2a1a0f24`,
  accent butter `#f3cb5a` with espresso text on it, chips on oat `#f3e9d6`.
  **Palette B:** espresso `#2a1a0f` card, `#fbf6ec` text, `#c9bfb2` dim, butter accent.
  Use the site's `--c-*` tokens for all of these.
- **Proposed steps (5), wording to confirm against the live site:**
  1. What can we bake for you? (multi): A custom cookie order / Catering for an event / A gift box / Wholesale / Just a question
  2. Tell us about it: the date you need it (text), roughly how many cookies (single: Under 2 dozen / 2 to 5 dozen / 5 dozen or more / Not sure yet), anything we should know (textarea)
  3. Pickup or delivery? (single): Delivery / Pickup, when available / Not sure yet
  4. How did you hear about us? (single, optional) *(palette shift here)*
  5. Where can we reach you? name, email, LINE ID or phone (optional)
- Store in the site's Neon database (new `enquiries` table + insert-only login), list them in
  the existing Clerk-protected admin, email the bakery's address.
- Update: the privacy page under `src/app/(marketing)/privacy`, `CLAUDE.md`, `HANDOFF.md`, `RUNBOOK.md`.

## Site notes: Grass Roots Sports

- Repo `C:\Users\h\grassroots-sports`, branch `main`, Next.js 16 + Payload CMS + Neon + Clerk +
  Resend + `next-intl` (`src/messages/en.json`, `th.json`). Live at grassrootssports.org.
- It ALREADY has a contact form: `src/components/ContactForm.tsx` and
  `src/app/api/contact/route.ts` (honeypot, `@/lib/rateLimit`, Resend, a required
  `consentPrivacy` checkbox). Replace the component with ContactFlow and extend the route;
  keep its rate-limit helper and the consent requirement (add the consent checkbox to the last
  step and reject on the server without it). It emails only today; add storage as a Payload
  collection (staff read it in the Payload admin) unless Henry prefers a plain table.
- The registration flow (`/register`, `api/register`) is separate. Do not touch it. "Join a
  program" in this form should end with a link to registration.
- **Mark:** the favicon is the tree-in-a-circle logo (`src/app/icon.png`), too detailed at 28px.
  Use a simplified inline SVG: a circle with the tree's trunk and canopy, in the accent color.
- **Palette A:** ivory `#f4f2ec` card, charcoal `#171a19` text, forest `#3a7d2c` accent.
  **Palette B:** charcoal `#171a19` card, ivory text, lime `#d5f36a` accent with charcoal text.
  Square corners and the condensed uppercase headings, as on the site. Use its `--color-*` tokens.
- **Proposed steps (4):**
  1. How would you like to get involved? (multi): Join a program / Coach or volunteer / Partner or sponsor / Invest / Something else
  2. Who is it for? (single): A child (youth) / A teen / An adult / A school or organization, plus a short message (textarea)
  3. When would you like to start? (single) *(palette shift here)*
  4. Where can we reach you? name, email, LINE ID or phone (optional), privacy consent (required)
- All strings in both message files. Update `[locale]/privacy`, `CLAUDE.md`, `HANDOFF.md`,
  `SESSION_NOTES.md`, `env.example`.

## Prompt to start a site session

Paste this into a Claude Code session opened in the site's repo:

> Read `C:\Users\h\HJU.dev\plans\CONTACT_FLOW.md` in full, then this repo's CLAUDE.md. Install
> Contact Flow on this site following that file's workflow (section 9) and this site's notes.
> Start with step 2: propose the steps, palettes, mark, storage and recipient to me in plain
> words and wait for my yes before writing code. Work on a feature branch.
