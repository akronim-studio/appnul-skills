---
name: ux-declutter
description: >-
  Break down an overcrowded UI block ("visual mess", "everything feels important",
  "cluttered block", "перегружен", "бардак"): remove redundancy, restore hierarchy,
  and replace noisy numeric rows with clean visual scales.
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "ui"
---

# Decluttering an Overcrowded UI Block

Goal: one unmistakable focus per block, everything else subordinated. Less text, more meaning conveyed through shape, spacing, and restrained color.

## Steps

1. **Inventory.** Capture a "before" screenshot. List every element inside the block: text strings, numbers, buttons, typography styles (size, weight, color), and alignment axes.
2. **Sort into 4 buckets.** Assign every element to **exactly one** bucket:
   - Needed to make a decision right now → **keep**.
   - Duplicated elsewhere in the interface → **remove** (note where it still lives).
   - Learned naturally through play or interaction (consequences, detailed rules) → **remove** or reduce to a brief hint.
   - Pure decoration with no meaning (redundant dividers, echoes, filler captions) → **remove**.
3. **Match neighbor hierarchy.** If sibling reference cards exist, mirror their exact role cadence: micro eyebrow (small caps) → headline (display font) → subtle hint (muted caption). Parallel blocks share identical roles and dimensions.
4. **One alignment axis.** Do not mix centered elements and edge-aligned columns inside one block. Typical reliable split: text column on the left, visual on the right.
5. **Numbers → visual shape.** When an exact number does not change the user's immediate decision, replace a noisy row of digits or badges with a single scale and marker. Communicate valence through color (red → neutral → green) rather than prose.
6. **Shorter labels.** Keep scale endpoints to 2–3 words (e.g., `Hostile — calmer`). Do not render long rule explanations inline.
7. **Verify.**
   - At most **3 text styles** inside the block.
   - **1 alignment axis** across the block.
   - Neighboring blocks agree in rhythm and width.
   - Capture an "after" screenshot and compare side by side against "before".
   - Lint, tests, and layout checks pass.

## Rules

- Do not alter structure or copy outside the target block.
- Never discard information silently: in your summary, list every removed item and where it now lives (or why it is better revealed later).
- If it is unclear whether a detail matters for the user's decision, ask instead of deleting it.

## Report Format

Keep it concise: what changed (2–4 bullets), what was removed, and where that information lives now.
