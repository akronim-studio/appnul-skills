# appnul-skills

Open-source collection of cross-agent **AI skills** for clean UI craft, crisp RU/EN microcopy, and real game feel — starting with **`anti-neuroslop`**.

Works out of the box across **Cursor**, **Claude Code**, **Codex**, **Windsurf**, and **Antigravity** via the open [`SKILL.md`](https://agentskills.io) standard. Zero vendor lock-in, zero private plugins, zero prompt spam.

**[Visual Showcase & Live Before/After →](https://appnul-skills.pages.dev)** · [По-русски ниже](#русский)

---

## Real Before / After Results

Every image below comes directly from shipped projects — no mockups or staged UI.

| Before | After |
| :---: | :---: |
| ![Cheaters squad tabs before](site/assets/img/cheaters-tabs-before.webp) | ![Cheaters squad tabs after](site/assets/img/cheaters-tabs-after.webp) |
| *Nested tab boxes competing at equal visual weight* | *Chronicle era rail + unified deal cards (`anti-neuroslop` + `ux-declutter`)* |
| ![Kaiju Words case hero before](site/assets/img/kaiju-case-before.webp) | ![Kaiju Words case hero after](site/assets/img/kaiju-case-after.webp) |
| *Heavy gradient bar, 4 nested wrappers, crowded KPIs* | *Single dark canvas, calm 400–500 type, balanced rhythm* |

---

## Quick Install

Install the full 6-skill collection in one command:

```bash
npx skills add akronim-studio/appnul-skills
```

Or install just one skill (for example, `anti-neuroslop`):

```bash
npx skills add akronim-studio/appnul-skills --skill anti-neuroslop
```

### Manual Installation

Clone this repo and copy any folder from `skills/<slug>/` into your agent's skills directory:

- **Cross-agent project:** `.agents/skills/`
- **Claude Code:** `.claude/skills/` or `~/.claude/skills/`
- **Cursor:** `.cursor/skills/`
- **Antigravity:** `~/.gemini/config/skills/`

---

## Included Skills (6)

| Skill | Category | Triggers | What It Does |
| :--- | :--- | :--- | :--- |
| **[`anti-neuroslop`](skills/anti-neuroslop/SKILL.md)** ★ | `ui` | `"neuroslop"`, `"AI slop"`, `"нейрослоп"` | Auto 6-point visual self-audit (`1440` / `390` / landscape) + reactive redesign inside a standalone `neuroslop-review.html` workbench with 3–4 structurally distinct options before touching production code |
| **[`ux-declutter`](skills/ux-declutter/SKILL.md)** | `ui` | `"declutter UI"`, `"перегружен"`, `"бардак"` | 7-step triage that cuts redundant badges, enforces 1 alignment axis and ≤3 text styles, and swaps noisy numbers for visual scales |
| **[`ux-copy-flow`](skills/ux-copy-flow/SKILL.md)** | `copy` | `"clean UI copy"`, `"убери точки"`, `"живой текст"` | Natural headings, buttons, and short labels without decorative periods or choppy AI fragments |
| **[`ux-text-wrap`](skills/ux-text-wrap/SKILL.md)** | `copy` | `"orphan words"`, `"переносы строк"`, `"висячее слово"` | `text-wrap: balance/pretty`, `U+00A0` non-breaking spaces, `U+2011` hyphens, and semantic line breaks for RU/EN |
| **[`game-audio-real-sfx`](skills/game-audio-real-sfx/SKILL.md)** | `game` | `"game SFX"`, `"живой звук"`, `"аудио нейрослоп"` | Recorded CC0 foley & acoustic instruments (`Kenney` + `VSCO-2-CE`), DFT/FFT `f0` verification, Safari-safe `.wav`/`.mp3`, room reverb, and DFS safety tests |
| **[`game-progressive-ux`](skills/game-progressive-ux/SKILL.md)** | `game` | `"game onboarding"`, `"меню до первого хода"` | Story-driven game starts with zero pre-play menu walls and `?reset=1` fresh-player testing |

---

## Adding New Skills

This repo doubles as the single source of truth for both GitHub and [`appnul-skills.pages.dev`](https://appnul-skills.pages.dev).

1. Add `skills/<your-slug>/SKILL.md` (lowercase kebab-case, `license: MIT`, zero machine paths or prompt spam).
2. Add a matching metadata entry in [`skills/catalog.json`](skills/catalog.json).
3. Run `npm test && npm run check` to verify frontmatter, catalog parity, local references, and zero leaks.

---

## Русский

Открытая коллекция **AI-скиллов** для чистого интерфейса, живых текстов и игрового крафта — включая скилл **`anti-neuroslop`**, который ловит визуальный бардак до показа и по слову **«нейрослоп»** собирает локальный HTML-разбор с 3–4 структурно разными вариантами на `1440` и `390 px` вместо правок наугад.

- **Установка всего набора:** `npx skills add akronim-studio/appnul-skills`
- **Только анти-нейрослоп:** `npx skills add akronim-studio/appnul-skills --skill anti-neuroslop`
- **Работает в:** Cursor, Claude Code, Codex, Windsurf, Antigravity
- **Живая витрина с шторками «До / После»:** [appnul-skills.pages.dev](https://appnul-skills.pages.dev)

---

## Creator & Channels (`@appnul`)

Built by **[David Akronim](https://akronim-studio.pages.dev)** for **«Аппнул — аппы за вечер» (`@appnul`)** — new apps, breakdowns, and fresh skills released openly:

- **Telegram:** [t.me/appnul](https://t.me/appnul)
- **YouTube:** [youtube.com/@appnul](https://youtube.com/@appnul)
- **TikTok:** [tiktok.com/@appnul](https://tiktok.com/@appnul)
- **Instagram:** [instagram.com/appnul.app](https://instagram.com/appnul.app)
- **Channel Hub:** [appnul.pages.dev](https://appnul.pages.dev)
- **Portfolio:** [akronim-studio.pages.dev](https://akronim-studio.pages.dev)

MIT License · Copyright (c) 2026 David Akronim
