# 8-bit Interactive Portfolio — Build Spec

**Status:** agreed plan, ready for implementation
**Base:** `main` @ `c358cdc`
**Deploy:** GitHub Pages, legacy build from `main` — every merge to `main` goes live
**Ship target:** variant route, `main` keeps serving the current site until sign-off

---

## 1. Thesis

> The aesthetic is not decoration. It is justified by the interaction.

An 8-bit skin on a text portfolio reads as novelty. An 8-bit skin on a **playable sandbox** reads as craft — game framing is how people accept "this is a simulation, poke at it."

The site must still do its one job: convince a busy executive, in under a minute, that this person protects their time. Every demo exists to prove one claim. The visitor should *cause* the evidence, not watch it.

**The portfolio's thesis, in one line:** these systems refuse to bluff. The rarest, most hireable EA trait is an assistant who says "Not found" instead of inventing something plausible.

---

## 2. Hard constraints

Non-negotiable. A demo that violates these is cut, not fixed.

1. **Content first.** Role, outcome, and proof are readable before any canvas paints. No splash, no "press start", no click-to-enter gate.
2. **`hire_me` / intake reachable at all times.** No demo may trap or delay the CTA.
3. **Honesty labels are mandatory** (§6). Three states, always visible, never blurred.
4. **Mobile-first.** Execs open these links from LinkedIn on a phone. Phone layout is the design target, not the fallback.
5. **Every demo has a text transcript** — this is simultaneously the no-JS fallback, the reduced-motion path, and the SEO surface.
6. **No audio. Ever.**
7. **Keyboard operable**, visible focus rings, respect `prefers-reduced-motion`.
8. **No secrets, no API keys, no third-party runtime calls.** Live demos run entirely client-side.

---

## 3. Demo slate

Five demos. "10 shipped" stays as the existing list — demos are for the five with the best proof-per-pixel.

| # | Demo | Claim it proves | Mode | Build cost |
|---|---|---|---|---|
| 1 | daily digest — scrub a week, watch 7am assembly | quiet mornings | `replay` | M |
| 2 | calendar intel — feed it a sabotage calendar → it flags → **you approve/reject** each fix | prevention + human-in-loop | `replay` | M |
| 3 | triage — deal 6 emails, incl. one it once got wrong → correction propagates | *self*-correcting | `replay` | L |
| 4 | **the gate** — one panel, 3 rule-packs, paste text → run the quality gate | refuses to bluff | **`live`** | S |
| 5 | sales prep — paste a URL → roster sweep with `[Confirmed]` / `[Not found]` log | sourced, disambiguated research | `replay` | M |

### Why #4 and #5 replaced the earlier candidates

The three n8n tools cannot be demonstrated on a static page, so they carry a `simulation` label — honest, but it weakens every neighbouring demo. The two skill packages (`sop-builder`, `sales-call-prep-and-recap`) have a **deterministic quality gate** at their core. That gate is computable in the browser with no model, no key, no cost, no leakage. So #4 is genuinely live: the visitor runs the skill's real most-important step.

**Shared spine of both skills** — this is the portfolio's argument:

| | sop-builder | sales-call-prep |
|---|---|---|
| One rule | "Never invent a step" | "No source, no fact" |
| Flag | `[NOT DEFINED - confirm before use]` | `[Not found]` + source URL |
| Gate | STEP 4 quality check | STEP 4 verification pass |
| Line | "A flagged SOP is better than a wrong SOP." | "A blank is correct; an invented name/school/hobby is a failure." |

> **Scope honesty:** these are skill packages, not apps. Demo #4 reconstructs the *procedure* in the browser. It does not call the model, and the page must never imply otherwise.

### One rule-pack is missing

The `writing` pack (plain-english auditor) needs its source skill file to encode accurately. **Do not invent its rules.** Until supplied, ship #4 with `sourcing` + `sop` packs only and omit the third tab.

---

## 4. Micro-demos (build regardless — cheap, high delight)

### 4a. The gap slider (sales Mode 3)
Drag "contact me in…" from 5 days → 3 weeks. Watch the *"Would you like to set up another call?"* sentence appear/disappear at the 2-week boundary.

Exact rule from the skill:
- `gap > 2 weeks` → include the scheduling sentence
- `gap <= 2 weeks` → **delete** that sentence, sign-up link only

Literally rule-following, trivially verifiable, delightful in 8-bit. ~30 lines.

### 4b. The honest holes
In demo #5's roster sweep, two entries must deliberately return `[Not found]` and one name-collision must carry a disambiguation note ("two people share this name; selected the one at Acme per LinkedIn"). Showing the gaps *is the point*. A demo that returns a perfect roster proves nothing.

---

## 5. Architecture

One engine, N data files. The failure mode to avoid: five bespoke animations.

```
index-8bit.html          # shell, skin, scene host
/assets/sprites/         # 320x180 logical, integer-scaled PNGs (+ .svg sources)
/css/skin.css
/js/engine.js            # step-script runner + scene/rAF loop
/js/gate.js              # rule-pack evaluator (live demo #4)
/js/demos/digest.json    # content, not code
/js/demos/calendar.json
/js/demos/triage.json
/js/demos/sales-prep.json
/js/packs/sourcing.json  # rule-packs for #4
/js/packs/sop.json
```

Adding a sixth demo later = one JSON file. No build step: plain files, served by Pages.

### 5.1 Step-script schema (simulated demos)

```json
{
  "id": "daily-digest",
  "title": "executive-daily-digest",
  "claim": "quiet mornings",
  "label": { "kind": "replay", "text": "real run, 12 sep" },
  "transcript": ["5:00am  calendar synced", "6:40am  3 conflicts flagged", "7:00am  digest delivered"],
  "steps": [
    { "t": "scene",   "actor": "digest", "state": "idle" },
    { "t": "say",     "text": "weekday run — tuesday" },
    { "t": "collect", "from": "calendar", "text": "11 events" },
    { "t": "flag",    "target": "conflict:2pm-sync", "text": "double-booked" },
    { "t": "propose", "id": "p1", "text": "move 2pm sync to 2:30" },
    { "t": "await",   "approve": "p1" },
    { "t": "resolve", "id": "p1", "on": "approved", "then": "applied" },
    { "t": "resolve", "id": "p1", "on": "rejected", "then": "left for human" },
    { "t": "deliver", "channel": "slack", "text": "digest sent 7:00am" }
  ]
}
```

Rules:
- `await` is the human-in-the-loop gate. It blocks the script until the visitor acts. **Never auto-resolve it.**
- `rejected` must always have a graceful path — showing that a refusal is respected is worth more than showing success.
- Ambient motion uses a seeded RNG so a replay is byte-identical every viewing.
- Every script must render a complete `transcript` array with JS disabled.

### 5.2 Rule-pack schema (live demo #4)

```json
{
  "id": "sourcing",
  "label": "no source, no fact",
  "rules": [
    { "id": "S1", "severity": "error",
      "check": "factLineWithoutSource",
      "message": "unsourced fact — add (source: URL) or tag [Not found]" },
    { "id": "S2", "severity": "error", "check": "hedgeWords",
      "message": "no 'likely/probable' — if not confirmed it is [Not found]" },
    { "id": "S3", "severity": "warn", "check": "missingIdentityConfidence" },
    { "id": "S4", "severity": "warn", "check": "missingResearchLog" }
  ]
}
```

`run(text) -> { violations: [{ rule, line, message, severity }], tally: { confirmed, notFound } }`

Deterministic, synchronous, no network. Whole evaluation must complete in < 16ms for a 5KB paste.

### 5.3 Encoded rules (from the actual skill files)

**sourcing** (sales Mode 1/2/3):
- S1 every fact line carries `(source: URL)` **or** an explicit `[Not found]` / "Not publicly mentioned"
- S2 banned hedges: `likely`, `probably`, `presumably`, `appears to be` — "no 'likely/probable' tags"
- S3 `Identity Confidence:` line present at top of output
- S4 `Research Log` block present with confirmed/not-found tallies
- S5 (warn) `[Confirmed]` present without a URL on the same line
- *Not automatable:* roster completeness. Do not fake a check for it — surface it as a human-only criterion in the transcript.

**sop** (sop-template.md + STEP 4):
- P1 `Last Updated:` and `Next Review:` both filled (or flagged)
- P2 required sections present: Overview, Goal/Done When, Owner, Trigger, Frequency, Access Required, Video, AI Agent, Step-by-Step, Troubleshooting
- P3 every numbered step contains `Done when:`
- P4 Troubleshooting has ≥ 2 entries
- P5 no blank field — unfilled must be `[NOT DEFINED - confirm before use]`
- P6 `mermaid` node order/count matches the numbered steps
- P7 no paragraph text where bullets are required (heuristic: prose run > 2 sentences in a bullet-only section)

---

## 6. Honesty labels

Three states. Fixed copy, always adjacent to the demo chrome, ≥12px, contrast-compliant.

| State | Label text | Use |
|---|---|---|
| live | `live — runs in your browser` | #4, calculator |
| replay | `replay — real run, <date>` | #1, #2, #3, #5 |
| illustrative | `simulation — illustrative` | any demo using invented numbers |

For an EA brand, "this is a replay, not a fake" *is* the trust signal. Never blur the boundary to make a demo look more real.

---

## 7. Content sanitization — mandatory

The `sales-call-prep-and-recap` skill embeds DSM Talent internals: agency name, an individual's name, booking URL, `[redacted]` engagement fee, Canva sales-deck URLs, signup codes, salary bands.

Publishing an employer's sales playbook is wrong twice: it leaks their pricing, and for someone whose product *is* discretion, it signals you'd publish a client's playbook. **Keep the structure, replace the specifics.**

Banned strings — none may appear in the shipped bundle:

```
DSM Talent · DSM Talent · [redacted] · [redacted] · [redacted]
[redacted] · [redacted] · [redacted] · [redacted] · [redacted]
```

Replace with a fictional counterpart: agency **"Northwind Talent"**, fictional prospect, fabricated-but-plausible rates. Structure and rules stay identical — that's what's being demonstrated.

Pre-flight check (must pass before merge):

```bash
! grep -rniE 'dsm talent|[redacted]|[redacted]|[redacted]|[redacted]|[redacted]|[redacted]' index-8bit.html js/ assets/
```

---

## 8. Visual + motion system

- **Canvas:** logical `320x180`, scaled by integer factor only, `image-rendering: pixelated`. No fractional scaling, ever — it destroys pixel fidelity.
- **Palette:** 4–5 colours max, derived from the current blush / lilac / ivory on a dark base. Pixel ≠ neon arcade.
- **Type:** pixel font for headings and micro-labels only. Body copy stays in a legible face (Inter). **Pixel body text on a phone is where these sites die** — and it's an accessibility failure, not a taste call.
- **Sprites:** hand-authored for actors that carry meaning; CSS/SVG pixel grid for chrome. Budget ≤ 60KB total, PNG or SVG-embedded.
- **Motion:** one `rAF` loop; pause via `IntersectionObserver` when offscreen; static first frame under `prefers-reduced-motion`; never animate text the visitor is reading; no CRT scanlines over copy (contrast).

---

## 9. Performance + a11y budgets

| Metric | Budget |
|---|---|
| HTML + CSS + JS (initial) | ≤ 120 KB |
| Sprites | ≤ 60 KB |
| LCP, 4G mobile | < 2.0 s |
| CLS | < 0.05 |
| Gate evaluation, 5KB paste | < 16 ms |
| Text contrast | ≥ 4.5:1 |

Accessibility per demo:
- `<noscript>` renders the transcript list
- canvas gets `role="img"` + `aria-label` reflecting current state
- step changes announced via a polite live region
- all controls keyboard-reachable, focus-visible
- reduced-motion path is the transcript, static

---

## 10. Phases

| Phase | Deliverable | Done when |
|---|---|---|
| **P0** | Spec sign-off, missing `writing` rule-pack requested | this doc merged |
| **P1a** | Engine + demo #1 vertical slice | digest replays start→finish on a phone, transcript present |
| **P1b** | `gate.js` + `sourcing` pack (live) | paste of a real cheat sheet flags exactly the unsourced lines |
| **P2** | Demos #2, #3, #5 as JSON; micro-demos 4a, 4b | all scripted, all labelled, no bespoke animation code |
| **P3** | 8-bit recomposition (scene, sprites, skin) | palette + canvas + type rules hold on 390px and 1440px |
| **P4** | a11y + perf + mobile pass | all §9 budgets met |
| **P5** | Ship variant route, keep `main` live | both versions reachable; sign-off before any replacement |

P1a and P1b are deliberately parallel and small: one proves the *scene engine*, the other proves the *live honesty claim*. Neither depends on the skin — don't start P3 until both pass, or the aesthetic will paper over structural problems.

---

## 11. Definition of done (per demo)

- [ ] states one claim, in the demo's own copy
- [ ] visitor causes the outcome (acts, doesn't watch)
- [ ] `await` gate respected; `rejected` path is graceful
- [ ] honesty label present and correct
- [ ] transcript renders with JS disabled
- [ ] keyboard operable; live region announces steps
- [ ] static under `prefers-reduced-motion`
- [ ] ≤ budget on a throttled 4G phone
- [ ] no banned strings (§7)

---

## 12. Open questions

1. **`writing` rule-pack** — need the plain-english auditor skill file to encode it. Until then #4 ships two tabs.
2. **Numbers** — may demos cite real (anonymized) figures such as "flagged 3 of 11 conflicts"? Vague demos read as invented; fabricated precise ones are worse.
3. **Route name** — `/8bit`, `/lab`, or `/play`?
4. **Replay dates** — which real runs anchor the `replay` labels?
5. **Sprite authoring** — hand-drawn pixel art (better, slower) vs CSS/SVG grid (faster, stiffer)?

---

## 13. Not in scope

- Replacing the current site (P5 keeps both; replacement is a separate decision)
- Any backend, auth, or model call from the page
- Recovering the unpublished Nov 5 `index-*-preview.html` work — not present in this repo or this environment. If reusable, it must be recovered before P3.
