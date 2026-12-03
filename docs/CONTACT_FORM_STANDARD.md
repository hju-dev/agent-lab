# Contact form standard (Contact Flow)

> Rule for every agent that builds or changes a website for Henry or one of his clients.
> Set by Henry on Nov 12, 2026. The full build spec is `docs/playbooks/CONTACT_FLOW.md`
> (a copy of `C:\Users\h\HJU.dev\plans\CONTACT_FLOW.md`; if the two differ, the HJU.dev one wins).

## The rule

**Every site gets Contact Flow as its contact form.** Never ship a plain
name / email / message form, a third-party form embed (Google Forms, Typeform, Formspree and
the like), or a bare `mailto:` link as the only way to get in touch.

Contact Flow is a card that asks one question per screen: a small site mark and a step
counter on top, a progress line, tap-to-select chips or text fields, Back and Continue, a
color shift for the last steps, and a thank-you screen. Answers are stored in the site's own
database and emailed to the site's owner.

Exceptions need Henry's written OK in the task, and the agent says so in its draft:
- a platform that cannot run custom code (Wix: build the same steps with the platform's own
  form tools and follow the design rules as closely as it allows);
- a site with no backend at all, where Henry has chosen not to add one.

## What the agent does on a site task

1. **Read** `docs/playbooks/CONTACT_FLOW.md` in full, and the site repo's `CLAUDE.md`.
2. **Draft a proposal** for the approval desk before writing code. In plain words:
   - the steps and options, in the site's own wording (4 to 6 steps, one idea each);
   - which step the color shift starts on (normally the second-to-last);
   - the two palettes, taken from the site's existing color tokens;
   - the mark: `//` on hju.dev only; on any other site a small mark based on that site's favicon;
   - where inquiries are stored (the site's own database) and who is emailed.
3. **Build on a feature branch** only after the proposal is approved. Port the reference
   implementation; do not redesign its behavior.
4. **Update the site's documents in the same change** (see below).
5. **Check it** against the done checks below and attach the evidence to the draft.
6. **Stop at the approval desk.** Nothing is merged or deployed without Henry's yes, and on a
   client site Henry shows the client first.

## Documents that change with it (always)

A contact form collects personal data, so these are part of the task, not follow-ups:

- the site's **privacy page**: what is asked, where it is stored, who reads it, the email
  provider (Resend), the rate-limit note, the retention period (12 months by default), how to
  ask for deletion; every language the site has;
- the site's **accessibility statement**, if it lists what was checked (claim only what was tested);
- the repo's **`CLAUDE.md`**, **`HANDOFF.md`** or session notes, and **`.env.example`**;
- any **chat-assistant content or `llms.txt`** that describes how to get in touch.

A draft that changes the form without these is incomplete and must be marked so.

## Hard limits (no exceptions)

- **No secrets in chat, drafts, logs or commits.** Keys go in env vars; Henry types them in.
- **Client data stays with the client.** A client site stores its inquiries in its own
  database through a login that can only add rows. It never writes to Henry's dashboard.
- **The endpoint never echoes a submission** and never returns stored data. It logs why a
  delivery failed, never what the visitor wrote or their email address.
- **Fail closed:** if the rate limiter is unreachable, refuse the request.
- **No emojis** in the form, its icons or its emails. Line icons (inline SVG) only.
- **Wording comes from the site.** No services, prices or promises the site does not already make.
- **Real form controls** (inputs, labels, fieldsets). Keyboard and screen-reader use must work.

## Done checks

- [ ] Every rule in the spec's "Behavior that must not change" section holds (checked in a real
      browser at 390px and 1280px, keyboard only, and with reduced motion on).
- [ ] Text contrast is at least 4.5:1 in both palettes, including hint text.
- [ ] Validation, honeypot, wrong-origin and leak tests exist and pass; lint and build pass.
- [ ] One clearly marked test inquiry was stored AND emailed with the real keys, then deleted.
- [ ] The store login was tested: it can insert, and it is refused read, update and delete.
- [ ] Privacy page and the other documents above are updated, in every language.
- [ ] Screenshots attached: first step, the shift step, the last step, the thank-you screen.
- [ ] Henry approved; on a client site the client approved too.

## Worked examples

Three configs exist to copy from. Each shows the same kit in a different voice.

| Site | Steps | Shift at | Mark | Palette A → B | Stored in | Notes |
|---|---|---|---|---|---|---|
| hju.dev (live) | 5: need, project, timeline, budget (optional), contact | 4 | text `//` | charcoal `#121815` → deep green `#0a2219`, mint accent | Henry's dashboard database, `/dashboard/enquiries` | Reference build. Vanilla JS. |
| Big T's Bakery (planned) | 5: what to bake, details, pickup or delivery, how you heard (optional), contact | 4 | favicon badge image, 28px | paper `#fbf6ec` → espresso `#2a1a0f`, butter accent | the bakery's own Neon database, shown in its admin | Catering keeps its own flow. Bilingual EN/TH. |
| Grass Roots Sports (planned) | 4: get involved, who it is for, when, contact + consent | 3 | simplified tree-in-circle SVG | ivory `#f4f2ec` → charcoal `#171a19`, lime accent | a Payload collection, shown in the Payload admin | Replaces the existing form; registration stays separate. |

hju.dev's first step, as the pattern for a config entry:

```js
{ title: 'What do you need help with?',
  fields: [{ id: 'needs', type: 'multi', label: 'What you need', hint: 'Select all that apply', required: true,
    options: [
      { id: 'web', label: 'Web development', icon: 'code' },
      { id: 'rebuild', label: 'Rebuild or redesign', icon: 'refresh' },
      { id: 'ai-chat', label: 'AI chat assistant', icon: 'chat' },
      { id: 'maintenance', label: 'Ongoing maintenance', icon: 'wrench' },
      { id: 'other', label: 'Something else', icon: 'dots' },
    ] }] }
```

The same step for a bakery reads "What can we bake for you?" with its own five options, and
for a sports nonprofit "How would you like to get involved?". The structure never changes;
the words, colors and mark always do.

## When auditing a site (Site Doctor and similar)

Flag as a finding, with the fix "install Contact Flow":
- a contact page with only a `mailto:` link or only a chat link;
- a plain single-screen contact form, or a third-party form embed;
- a contact form whose privacy page does not mention it.
