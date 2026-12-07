# 16-bit Interactive Portfolio — Build Spec

**Status:** in progress. §0 records every decision made after the first draft and overrides older sections where they disagree.
**Base:** `main` @ `8709de3`
**Deploy:** GitHub Pages, legacy build from `main` — every merge to `main` goes live
**Status:** live at `/` since 7 Dec 2026 (signed off by Mariane). Previous homepage is in git history.

---

## 0. Decisions since the first draft (7 Dec 2026)

| Topic | Decision | Overrides |
|---|---|---|
| Resolution | **16-bit**, not 8-bit. Character is 48×64 with four shades per material. | §8 |
| Palette | Our own, not Rose's. 10 ramps × 4 tones (below). Anchored on three colours already on the live site. | §8 |
| Character | Drawn from her two photos: long straight black hair, wispy bangs. **Blazer** is the default outfit; denim is the alternate. Headset only at the desk and in the alert pose. | — |
| Setting | Skill clips happen at a **tech workstation** (wall calendar, inbox, live chart, code monitor). The open world is kept for site navigation later. | — |
| Skill clips | **Auto-play walkthroughs**, like the numbered case studies on ali-executive.github.io but animated. The approval moment is *shown* (cursor taps the choice); the visitor can pause, replay, or jump to a step. The live gate (#4) stays interactive. | §2.3 copy, §5.1 `await` rule, §11 "visitor causes the outcome" — for clips only |
| Data | **Sample** data, labelled on the clip ("sample · made-up meetings") and in a note below it. | §6 `replay` labels, until real runs are supplied |
| Sensitive content | **Destructive redaction, never visual.** Own artifacts ship real; public research ships real with URLs; the employer layer is removed before the file is written and shown as `[redacted: reason]`. CSS blur is not redaction. | §7 "Northwind Talent" fictionalisation |
| Routes | `/new/` = homepage preview (noindex). `/lab/` = shared engine (`character.js`, `scenes.js`), character sheet, clips. | §5 file layout, §12.3 |
| Homepage | **The world is the homepage.** A night city seen from a balcony; she stands with her back to the visitor; each featured tool is a building with a pinned status card (status copied from work.log). Left column: intro, CTAs, tools. Bottom: journey (from work.log dates) and an "on duty" panel of the live tools. No audio widget (§2.6). Inspired by a Pinterest homepage shot; layout borrowed, nothing copied. | §3 slate presentation |
| Homepage v2 | She **faces the visitor** with a typed speech bubble. **Every tool has a building** (10) with a clickable pin; five featured tools also get floating cards. **Skills and Work are merged**: one card per tool with its building, what it buys you, status, and its walkthrough. New **Resume** section from her resume file; journey strip uses her career years. Walkthroughs are built only from the tool's own skill file. | earlier homepage row |
| Calendar clip | Follows the real `calendar-management` daily review: map link, notes, colour, Busy/Free, double bookings, holidays, unconfirmed external guests. A double booking is **flagged, then moved only after the exec picks which comes first.** The 7 am report belongs to a separate skill and is not in this clip. | §3 row 2 |

**Palette** (shadow → highlight; ✓ = already on the live site)

| Ramp | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| night | `#0d0a16` | `#17122a` | `#221a3a` | `#2e2450` |
| rose | `#5c2f47` | `#8b5a74` | `#b47a9a` ✓ | `#d79cb8` |
| lilac | `#3f3470` | `#6a5aa8` | `#b9a7e8` ✓ | `#d9cdf5` |
| hair | `#14101f` | `#241d33` | `#3b3154` | `#5a4d7d` |
| skin | `#8b5648` | `#c08a72` | `#e3ab92` | `#f7d5bf` |
| denim | `#2b3554` | `#3f4d78` | `#5b6d9c` | `#8e9cb0` |
| paper | `#b9b0c4` | `#dcd6cc` | `#f2efe9` | `#f5efe6` ✓ |
| gold | `#7a5320` | `#b8863f` | `#d8b26a` | `#f0d9a8` |
| green | `#1f3a2e` | `#345c47` | `#4f8a68` | `#7fbf9a` |
| warn | `#5e2632` | `#9a4452` | `#e08a8a` | `#f2b8b0` |

Rules: shadows lean violet and highlights lean warm; outlines use the material's own darkest tone (near-black only for hair and the silhouette); checker dither on large areas only, never the face; hair stays violet-black so it reads on dark rooms.

**Open:** the calendar skill colours external meetings orange; the palette has no orange, so rose stands in (explained under the clip). Add an orange ramp if the clip should match a real calendar.

---

## 1. Thesis

> The aesthetic is not decoration. It is justified by the interaction.

A pixel-art skin on a text portfolio reads as novelty. A pixel-art skin on a **playable sandbox** reads as craft — game framing is how people accept "this is a simulation, poke at it."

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

Literally rule-following, trivially verifiable, delightful in pixel art. ~30 lines.

### 4b. The honest holes
In demo #5's roster sweep, two entries must deliberately return `[Not found]` and one name-collision must carry a disambiguation note ("two people share this name; selected the one at Acme per LinkedIn"). Showing the gaps *is the point*. A demo that returns a perfect roster proves nothing.

---

## 5. Architecture

One engine, N data files. The failure mode to avoid: five bespoke animations.

```
new/index.html           # shell, skin, scene host (see §0 for current layout)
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
| sample | `sample · made-up <data>` | current skill clips (§0) |

For an EA brand, "this is a replay, not a fake" *is* the trust signal. Never blur the boundary to make a demo look more real.

---

## 7. Content sanitization — mandatory

Several skill files embed employer internals (agency name, an individual's name, booking URL, fees, deck links, signup codes, salary bands). None of it may ship.

**Mechanism: destructive redaction.** The value is removed before the file is written. CSS `blur`, overlays and black bars are not redaction: the text stays in the DOM, view-source, `curl`, screen readers and search indexes.

| Layer | Treatment |
|---|---|
| Artifacts she owns (her SOPs, runbooks, outputs) | ship real |
| Public research being demonstrated | ship real, **URLs intact** — the sourcing demo's proof is the links |
| Employer / proprietary layer | removed → `[redacted: <what kind>]`, never replaced with invented filler |

The live gate treats `[redacted: reason]` as a declared gap (valid) and a bare `[redacted]` as a violation. Don't ship source `.docx` training files; extract structure only.

Pre-flight check (must pass before merge):

```bash
# The banned-string list lives outside this repo (it would otherwise publish the very strings it protects).
# Run it locally against index.html, lab/ and assets/ before every merge; it must return nothing.
```

---

## 8. Visual + motion system

- **Canvases:** hero scene `120×84`, skill clips `240×135`, character `48×64`. Integer scaling only, `image-rendering: pixelated`.
- **Palette:** §0. No colour outside it without adding a full ramp.
- **Type:** pixel font (Press Start 2P / in-canvas 3×5) for labels only. Body copy stays in Inter. Pixel body text on a phone is an accessibility failure.
- **Sprites:** generated in code by `lab/character.js` (shapes → materials → automatic shading and outlines), so edits are small and no sprite PNG ships. A PNG sheet can be exported from `lab/character.html` when needed.
- **Motion:** one `rAF` loop at ~11 fps; pause via `IntersectionObserver` when offscreen; static frame under `prefers-reduced-motion`; never animate text the visitor is reading.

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
| **Status 7 Dec** | Character + palette done (`lab/`); calendar clip done (`lab/calendar-clip.html`); homepage hero preview at `/new/` | — |
| **P0** | Spec sign-off, missing `writing` rule-pack requested | this doc merged |
| **P1a** | Engine + demo #1 vertical slice | digest replays start→finish on a phone, transcript present |
| **P1b** | `gate.js` + `sourcing` pack (live) | paste of a real cheat sheet flags exactly the unsourced lines |
| **P2** | Demos #2, #3, #5 as JSON; micro-demos 4a, 4b | all scripted, all labelled, no bespoke animation code |
| **P3** | 16-bit recomposition (scene, sprites, skin) | palette + canvas + type rules hold on 390px and 1440px |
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

1. **`writing` rule-pack** — still needs the plain-english auditor skill file. Until then #4 ships two tabs.
2. ~~Numbers~~ — sample data for now (§0).
3. ~~Route name~~ — `/new/` and `/lab/` (§0).
4. **Replay dates** — only needed if real runs replace the samples.
5. ~~Sprite authoring~~ — generated in code (§8).
6. **Orange ramp** for external meetings (§0).

---

## 13. Not in scope

- Replacing the current site (P5 keeps both; replacement is a separate decision)
- Any backend, auth, or model call from the page
- Recovering the unpublished Nov 5 `index-*-preview.html` work — not present in this repo or this environment. If reusable, it must be recovered before P3.
