---
name: ux-text-wrap
description: >-
  UI typography line-wrapping rules for English and Russian ("orphan words", "text wrapping",
  "non-breaking spaces", "переносы строк", "висячее слово", "неразрывный пробел"): balanced
  headlines, non-breaking spaces after short words/numbers/dashes, and semantic breaks in
  short status messages.
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "copy"
---

# UI Text Wrap

Line-wrapping typography rules for crisp English and Russian interfaces. Sections 1–3 adjust only whitespace and CSS wrapping (never wording, layout, or design). Section 4 refines line breaks and trailing periods inside short status messages without changing words.

## 1. Balanced Short Lines (Headings, Buttons, Short Captions)

- When short text wraps onto two lines, it should split into roughly equal lines — never "one long line + one lonely word".
- CSS: apply `text-wrap: balance` only to headings, labels, and captions spanning a few lines.
- Paragraphs: apply `text-wrap: pretty` to eliminate single-word trailing lines where supported. Never apply `balance` to long paragraphs.
- After enabling `balance`, confirm alignment, container width, and spacing still match the layout.
- Do not let a badge or pill with short text stretch edge-to-edge across the viewport; constrain `max-width` so it forms 2–3 balanced lines.

## 2. Non-Breaking Spaces (`U+00A0`) & Hyphens (`U+2011`)

Insert a non-breaking space (`U+00A0`) after:
- Short 1–2 letter words:
  - **EN:** `a`, `an`, `I`, `in`, `on`, `to`, `of`, `at`, `by`, `or`, `is`, `as`, `no`
  - **RU:** `в`, `на`, `и`, `не`, `по`, `а`, `но`, `к`, `с`, `у`, `о`, `за`, `из`, `от`, `до`, `же`, `ли`, `бы`
- Before em/en dashes: `word — word` (never allow a dash to start a wrapped line).

Glue together:
- Number + unit: `5 min`, `3 days`, `10 USD`, `+4 HP`, `5 минут`, `3 дня`
- Abbreviations and initials: `т. д.`, `т. п.`, `e.g.`, initials with surnames.
- Currency/amount + preceding verb when needed (`billed $300`, `спишут $300`) so the number does not orphan on a new line.

Use non-breaking hyphens (`&#8209;` in HTML / `U+2011`) in brand names and compound terms so they never split mid-token (`Re‑start`, `web‑UI`, `A/B‑test`, `UX‑research`, `AI‑workflow`).

## 3. Encoding Non-Breaking Spaces

- In JSX and HTML: use `&nbsp;` (or the literal code point if the codebase already does).
- In JSON and i18n files: use the actual `U+00A0` character or `\u00A0` escape matching neighboring entries.
- Never paste invisible non-breaking spaces blindly from chat without verifying them by searching for `U+00A0` after editing.

## 4. Short Status Messages: One Thought Per Line

Applies to result banners, toasts, summaries, and captions made of 2–3 short sentences:
- Start each sentence on its own line instead of wrapping wherever space runs out.
- Omit the trailing period at the end of a broken line (the newline replaces it). Preserve `?`, `!`, ellipses, and quotes.
- Put a numeric outcome (reward, damage, price delta: `+4 HP`, `-30 coins`, `+4 здоровья`) on its own final line.
- If a single sentence itself exceeds one line, apply Section 1 balancing inside it.
- Do **not** apply this to multi-sentence prose paragraphs (keep normal punctuation there).
- When messages are assembled dynamically from fragments, split on `". "` at render time rather than manually rewriting every source string.

Example:
`Letter from home. Your team reads it in silence. +4 morale.`
→
```text
Letter from home
Your team reads it in silence
+4 morale
```

## 4a. Two-Phrase Subheadings & List Items

- When a subheading consists of **fact/claim + explanation**, insert a manual line break after the first phrase **only if** that first phrase fits completely on one line at the target viewport width.
- If the first phrase itself wraps, do **not** force a break — let the text flow naturally instead of creating a ragged "long line, tiny stub, long line" silhouette.
- Decide separately for desktop and mobile widths (`1440px` vs `390px`). Keep normal periods in this two-phrase prose pattern.
- In resume/feature bullet lists, break onto line 2 at a logical pause (`:`, `;`, `,`) so introductory labels sit cleanly on line 1 and product/tool enumerations sit intact on line 2 without trailing `and` / `и`.

## 4b. Zero Orphan Last Words

- Set `text-wrap: pretty` on body text blocks and `text-wrap: balance` on `h1` / `h2` globally.
- Where `pretty` is insufficient (short 2-line captions, large card titles), glue the final two words with a non-breaking space.
- Verify with a quick DOM script across `1440px` and `390px` (both RU and EN) to confirm zero blocks end with a single orphan word.

## 5. Boundaries

- Never touch code, URLs, emails, translation keys, placeholders, or template interpolations.
- Do not rewrite words or word order — flag ambiguous cases rather than guessing.
- Reuse an existing typographer/helper in the codebase instead of inventing a duplicate.

## 6. Verification

- Visually inspect wrapping at `320`, `375`, `768`, and `1440 px` (both RU and EN); for games, check the native target aspect ratio.
- Zero stranded short words, zero "long line + single word" wraps, and clean semantic breaks inside short status banners.
- Confirm only whitespace, line breaks, and terminal periods on short banners changed; lint and build pass.
