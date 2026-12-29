---
name: anti-neuroslop
description: >-
  Anti-neuroslop UI protocol and proactive visual self-audit. Activates in two modes:
  (1) AUTO — when building any new UI screen/block and before presenting visual work;
  (2) REACTIVE — when the user says "neuroslop", "AI slop", "redesign this UI",
  "нейрослоп", or "это нейрослоп" (full redesign with 3–4 structurally distinct
  options in a standalone HTML review workbench before editing production code).
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "ui"
---

# Anti-Neuroslop Protocol & UI Self-Audit

Catch visual clutter, nested "admin boxes", and sloppy AI defaults **before** showing work to the user — and whenever a taste decision is needed, show real side-by-side visuals instead of walls of text.

## Two Modes

1. **Auto (before showing UI work):** Runs automatically whenever building a new screen/block or preparing a visual handoff.
2. **Reactive (`"neuroslop"` / `"нейрослоп"`):** Full redesign pass with **3–4 structurally distinct visual directions** inside a self-contained local HTML review workbench **before** editing production code.

## Mode 1 — Proactive Self-Audit (6-Point Checklist)

Before presenting any new or redesigned UI, capture live screenshots at **`1440px`**, **`390px`**, and (for games) **mobile landscape**, then inspect them visually:

1. **Boxes inside boxes:** No redundant nested borders, card-in-card wrappers, or duplicate tab containers.
2. **Competing buttons:** Primary and secondary actions have unmistakably different visual weight.
3. **Dirty asset edges & halos:** No white sticker outlines, harsh `#fff` halos, or mismatched backgrounds on dark UI (verify actual RGBA alpha channels when unsure).
4. **Clipping & overlap:** No truncated text (`…`), colliding captions, horizontal overflow, or overlapping layers.
5. **Off-theme accents:** Button, border, and indicator accents match the active screen/era palette.
6. **Single grid:** Neighboring blocks and navigation align to one consistent width and alignment axis.

Fix every obvious defect autonomously **before** reporting back.

## Mode 2 — Reactive Redesign (`"neuroslop"` / `"нейрослоп"`)

Never patch production CSS blindly when asked to fix neuroslop. Follow this sequence:

1. **Diagnose first:** List the concrete defects in 3–5 tight numbered items (`What hurts → How to fix`). No prose essays.
2. **Load companion guidance & benchmarks:**
   - Apply `ux-declutter` and `ux-copy-flow` principles if installed.
   - Pick **2–4 real genre benchmarks** (shipped products, editorial layouts, or standout games — never vague adjectives like "modern SaaS").
3. **Build a standalone review workbench (`neuroslop-review.html`):**
   - Follow `references/review-viewer-template.md` to emit a single self-contained HTML file (zero external CDN dependencies).
   - First tab (**Overview**): `BEFORE` screenshot/crop with numbered defect callouts pointing to 3–4 directions.
   - Tabs **Option 1..4**: 3–4 **structurally different** (not mere color swaps), interactive, live options with a `Desktop 1440 / Mobile 390` toggle and isolated `srcdoc` iframes so CSS never leaks across variants.
   - Open or link the local HTML file so the user can inspect it in any browser.
   - *(Optional: if the host environment already has a visual design canvas MCP available, publish the same Overview + 3–4 variants there instead.)*
4. **Keep chat crisp:** Share the defect summary, a direct path/link to `neuroslop-review.html`, **1 crisp line per option**, and ask the user to reply with a number (`1–4`).
5. **Port only the winner:** After the user chooses an option, port **only** the approved layout into production code (without rewriting unrelated neighbors), then re-verify live screenshots at `1440`, `390`, and landscape (for games).

## Exceptions

Skip the full visual redesign pass for typos, 1–2 px nudges, and pure backend/code tasks with no UI surface.

## Hard Rules

- Never "fix blindly" in production code during a redesign before showing 3–4 distinct options visually.
- Never nest boxes inside boxes, add decorative trailing periods to headings/buttons, or stack identical neon gradients.
- Never bury the user in walls of text — show diagnosis, visual comparison, and one clear choice.
