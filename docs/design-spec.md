# Design Specification: `appnul-skills`

Open-source cross-agent AI skills collection (`github.com/akronim-studio/appnul-skills`) paired with a bilingual (`RU / EN`) visual showcase site (`https://appnul-skills.pages.dev`).

## Intent & Why

Viewers of `@appnul` ("Аппнул — аппы за вечер") ask for the `anti-neuroslop` UI workflow. Publishing the collection openly turns 6 private agent skills into a reusable, zero-lock-in package that:

1. Works out of the box with `npx skills add akronim-studio/appnul-skills` across Claude Code, Cursor, Codex, Antigravity, and Windsurf.
2. Acts as an extensible library where adding `skills/<slug>/SKILL.md` + 1 entry in `skills/catalog.json` updates both GitHub and the showcase site.
3. Serves as a standalone case study linked from `akronim-studio.pages.dev` (`N.06 · AppNul Skills`, category `Plugin`) and a growth hub for `@appnul`.

## Goals, Non-Goals & Anti-Goals

- **Goals:**
  - Zero PII, zero machine paths (`/Users/...`, `/home/...`, `C:\Users\`), zero personal names in prompt bodies, and zero private plugin dependencies inside `skills/*/SKILL.md`.
  - Universal `anti-neuroslop` Mode 1 (6-point proactive self-audit) and Mode 2 (reactive redesign triggered by `"neuroslop"` / `"нейрослоп"` generating a standalone `neuroslop-review.html` workbench with `1440 / 390` viewport switching).
  - Showcase website (`appnul-skills.pages.dev`): RU default + `?lang=en`, 3 authentic Before/After WebP comparisons (`Cheaters Prep Tabs`, `Kaiju Words Case`, `Cheaters Start & Combat`), filterable catalog (`All | UI | Copy | Game`), 1-click CLI & raw `SKILL.md` copy, `@appnul` social links, and `ak-pulse` cookieless analytics.
  - 3 structurally distinct visual concepts reviewed on a clean Design Board before building the final production site.
- **Non-Goals:**
  - Do not modify local private skills in `~/.gemini/config/skills/`.
  - No backend, CMS, login wall, or "subscribe to unlock" gate (MIT open-source).
  - Do not create a new GitHub organization (`akronim-studio` is reused).
  - Do not touch unrelated client sites or archived drafts.
- **Anti-Goals:**
  - Showcase UI looking like neuroslop (nested boxes, neon gradients, competing buttons, clipped typography).
  - Prompt spam (advertising `@appnul` inside `SKILL.md` instruction bodies; attribution lives only in YAML `metadata.author`, `README.md`, and the website).
  - Fake or reconstructed Before/After screenshots.

## Approaches Considered

- **Approach A (Chosen):** Single repo `appnul-skills` (`skills/` + `site/` + `scripts/`) deployed to Cloudflare Pages `appnul-skills.pages.dev`, cross-linked from `akronim-studio.pages.dev` and `appnul.pages.dev`. Mirrors `publish-desk` with one source of truth.
- **Approach B (Rejected):** Showcase inside `appnul.pages.dev/skills/` with skills in a separate repo — splits single source of truth across two projects.

## Repository Layout

```text
appnul-skills/
├── LICENSE
├── README.md
├── package.json
├── docs/design-spec.md
├── skills/
│   ├── catalog.json
│   ├── anti-neuroslop/
│   │   ├── SKILL.md
│   │   └── references/review-viewer-template.md
│   ├── ux-declutter/SKILL.md
│   ├── ux-copy-flow/SKILL.md
│   ├── ux-text-wrap/SKILL.md
│   ├── game-audio-real-sfx/SKILL.md
│   └── game-progressive-ux/SKILL.md
├── site/
│   └── assets/img/          # 3 verified Retina Before/After WebP pairs + logo
├── scripts/
│   └── check-skills.mjs     # Frontmatter, catalog parity, PII, spam & ref link checks
└── tests/
    └── check-skills.test.mjs
```

## Starter Skills (6)

| Slug | Category | Flagship | Purpose |
| --- | --- | --- | --- |
| `anti-neuroslop` | `ui` | Yes | 6-point self-audit + reactive 3–4 variant redesign in a local HTML workbench |
| `ux-declutter` | `ui` | No | 7-step cleanup for cluttered UI blocks |
| `ux-copy-flow` | `copy` | No | Natural headings, buttons, and labels without decorative periods |
| `ux-text-wrap` | `copy` | No | Balanced line wraps, non-breaking spaces, and zero orphan words (RU/EN) |
| `game-audio-real-sfx` | `game` | No | Recorded CC0 audio pipeline instead of harsh oscillator synthesis |
| `game-progressive-ux` | `game` | No | Story-driven game onboarding with zero pre-play menu walls |

## Authentic Before/After Pairs

1. **Cheaters · Squad Prep Tabs** (`cheaters-tabs-before.webp` → `cheaters-tabs-after.webp`, `1440×810`).
2. **Kaiju Words · Case Study Hero** (`kaiju-case-before.webp` → `kaiju-case-after.webp`, `1280×800`).
3. **Cheaters · Start & Combat Screen** (`cheaters-play-before.webp` → `cheaters-play-after.webp`, `1440×810`).

## Planned Cross-Project Integrations (gated on explicit approval)

1. Push to `https://github.com/akronim-studio/appnul-skills` and deploy `https://appnul-skills.pages.dev`.
2. Add `https://appnul-skills.pages.dev` to `ak-pulse` Worker `ALLOWED_ORIGINS` and redeploy.
3. Add external card `N.06 · AppNul Skills` (`Plugin`) to `akronim-studio.pages.dev` (`All 11 → All 12`, `Plugin 2 → Plugin 3`).
4. Add Skills Collection card to `https://appnul.pages.dev`.
