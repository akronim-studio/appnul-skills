---
name: game-progressive-ux
description: >-
  Design game starts, onboarding, squad/recruitment menus, and progression so players
  never drown in menus before their first move and every new element enters through story
  ("game onboarding", "progressive disclosure", "menu wall", "онбординг игры", "обучение через сюжет").
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "game"
---

# Progressive Game Onboarding Through Story

Goal: players never drown in menus before their first move. Every new mechanic, character, or screen enters only when the narrative gives a clear reason for it.

## Rules

1. **Zero menus before the first move.** A short intro leads straight into mission one with a starter setup. Never show card draft screens, role selectors, shops, or squad management before the first win.
2. **Unlock through story events.** Introduce a new teammate, second map, squad screen, or mechanic only after a win or short story beat with 1-line motivation (e.g., `"Two of us can't clear the vault — let's bring an insider in"`).
3. **Ask only understood choices.** Never force a new player to pick between unfamiliar roles or abilities before they have completed at least one core loop by hand.
4. **Living characters over abstract slots.** Instead of selling an `"Empty Slot +3"`, let players recruit a named character with a one-line pitch and clear cost (e.g., `"Waiter for $200 — I'll pull the guards aside"`).
5. **Hide locked future chrome.** Mission one must not display disabled tabs, future-era lock icons, or `"← Back to Squad"` buttons if the player has never visited the squad screen.

## Pre-Review Checklist

- Path from launch to the first move consists solely of a brief skippable intro.
- Mission one shows **zero** buttons, tabs, or placeholders whose purpose the story has not yet explained.
- Every newly unlocked screen after a victory answers `"why am I here?"` within 1 second.
- A clean progress reset hook (`?reset=1`) exists so anyone can test the fresh-player journey from scratch.
