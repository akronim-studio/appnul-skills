---
name: ux-copy-flow
description: >-
  Write or refine UI headings, buttons, labels, and short captions without decorative
  periods or choppy fragments. Use for interface copy, microcopy, and landing-page text
  cleanup (including "убери точки", "живой текст", "микрокопи"); preserve meaningful
  punctuation and full-sentence prose.
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "copy"
---

# UI Copy Flow

Make short interface text read naturally. Apply this editorial preference to user-facing UI copy, including English and Russian. It is not a rule against punctuation in general.

## Rules

1. **Read the text in context.** Distinguish a heading, action label, or brief caption from a complete explanatory sentence or paragraph. Treat terse button actions as labels. Edit only the UI copy covered by the request; do not sweep documentation, messages, or the entire codebase.
2. **Omit decorative terminal periods.** Do not add a period to a short heading, button label, field label, navigation item, or phrase-length caption merely for visual emphasis. Remove an existing terminal period only when it has no grammatical or semantic purpose. Keep question marks, meaningful ellipses, and other necessary punctuation.
3. **Reconnect one fragmented thought.** Replace staccato fragments such as "Websites. Interfaces. For business." with a natural phrase using conjunctions or normal syntax. Do not just delete every period, and do not replace the stops with decorative slashes, bullets, or dashes. Keep genuinely separate controls, list items, and distinct ideas separate.
4. **Protect meaningful punctuation.** Preserve normal punctuation in complete sentences and paragraphs, including full-sentence captions and headings. Preserve decimal points, dates, versions, URLs, email addresses, file names, initials, and abbreviations such as "Dr.", "e.g.", and "т. д." Never perform a blanket regex or global replacement of periods.
5. **Preserve the message.** Retain the original meaning, language, tone, terminology, numbers, qualifiers, and action intent. Do not invent benefits, promises, or urgency to make a phrase flow. Honor explicit user wording and approved brand names, slogans, quotations, or legal copy; leave ambiguous cases unchanged or flag them briefly.
6. **Keep the change copy-only.** When editing source files, change only relevant display strings. Preserve placeholders, translation keys, interpolation, markup, code syntax, and behavior. Keep the layout, styling, hierarchy, and component structure intact; if a rewrite cannot fit an existing limit, shorten it without losing meaning or flag the conflict.
7. **Explain the choice accurately when needed.** Say that decorative stops and fragmented phrases can interrupt visual rhythm or make this interface read less smoothly. Present this as a contextual editorial judgment. Do not claim every period is bad UX, assert accessibility or conversion effects without evidence, or invent research.

## Examples

| Context | Before | After |
| --- | --- | --- |
| RU hero heading | Сайты. Интерфейсы. Для бизнеса. | Сайты и интерфейсы для бизнеса |
| EN hero heading | Websites. Interfaces. For business. | Websites and interfaces for business |
| RU button | Сохранить изменения. | Сохранить изменения |
| EN button | Save changes. | Save changes |
| RU field label | Электронная почта. | Электронная почта |
| EN short caption | All plans. In one place. | All plans in one place |
| RU explanatory sentence | Мы создаём сайты для бизнеса. | Мы создаём сайты для бизнеса. |
| EN explanatory sentence | Your changes are saved. You can close this window. | Your changes are saved. You can close this window. |
| RU question | Забыли пароль? | Забыли пароль? |
| Meaningful dialog action | Export... | Export... |
| Technical UI values | v2.1.0 · 3.5% · 07.10.2026 | v2.1.0 · 3.5% · 07.10.2026 |
| URL and email | https://example.com · help@example.com | https://example.com · help@example.com |
| Abbreviations | Dr. Smith / т. д. | Dr. Smith / т. д. |

These examples illustrate context-dependent edits, not mechanical replacement patterns. Existing separators in technical values are preserved; do not introduce them as a substitute for a coherent phrase.

## Final Check

- Does each edited heading or label read naturally without decorative stops?
- Did you join only fragments of the same thought and preserve the meaning?
- Are complete sentences and all meaningful punctuation intact?
- Are protected strings, placeholders, and code syntax unchanged?
- Is the result within the requested copy scope and existing length constraints?
