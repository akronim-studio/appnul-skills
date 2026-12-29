---
name: game-audio-real-sfx
description: >-
  Use when designing, implementing, or fixing game sound effects (SFX), UI audio,
  or adaptive Web Audio music/grooves, or when procedural oscillator sounds feel
  synthetic, harsh, hissy, or cheap ("нейрослоп", "живой звук", "аудио нейрослоп").
license: MIT
metadata:
  author: "David Akronim (@appnul)"
  version: "1.0.0"
  category: "game"
---

# Real Game SFX Instead of Synthetic Oscillators

**Core principle:** Players should hear real physical materials (wood, felt, ceramic, cardstock, glass, metal, acoustic instruments) sharing one coherent room — not raw `createOscillator` beeps and white noise.

## Iron Rule

**No bare oscillators (`sine`, `triangle`, `square`, `sawtooth`) and no raw `noiseBuffer` as primary SFX, UI clicks, percussion, or arpeggios.**
- Source audio from **recorded CC0 assets** (foley + studio one-shot instruments).
- Oscillators are permitted **only** as a quiet fallback during the first milliseconds before sample decoding finishes or in headless unit tests (with samples loaded: `0` oscillators triggered).
- No vinyl hiss or white noise for hi-hats, rides, brushes, or UI clicks.
- No `square 880→660` sirens, `triangle 520→780` chirps, or generic `E5→B5` arpeggios.

## 1. Verified CC0 Sources (Public Domain — Safe for Web, itch.io & Steam)

- **Foley & UI:** Kenney Audio Packs (CC0) — `kenney.nl/assets` (mirror: `github.com/ETdoFresh/kenney.nl`):
  - `kenney_casinoaudio/Audio/` (cards, chips, stacks, dice)
  - `kenney_impactsounds/Audio/` (glass, wood, metal, impacts, footsteps on carpet/oak)
  - `kenney_rpgaudio/Audio/` (coins, cloth, locks, doors, creaks)
  - `kenney_interfacesounds/Audio/` (dry mechanical clicks)
- **Acoustic Instruments:** VSCO-2-CE (CC0) — `github.com/sgossner/VSCO-2-CE`:
  - `Strings/Solo Contrabass/Pizz/` (upright bass, `rr1`/`rr2` round-robin pairs)
  - `Keys/Upright Nr1/` (acoustic upright piano for chords, stings, and clusters)
  - `Brass/Trumpet/harmonM-sus/` (muted jazz trumpet)
  - `Brass/Tenor Trombone/stac/` (staccato trombone for noir accents)
  - `VSCO 1 Percussion/` (dampened kick, rimshots, claves)
- Always store `assets/audio/CREDITS.txt` alongside the audio files documenting exact sources and CC0 license.

## 2. Sample Preparation Pipeline (`ffmpeg` + `f0` Measurement)

1. Trim leading silence: `silenceremove=start_periods=1:start_silence=0.001:start_threshold=-45dB` (`-48dB` for sustained instruments).
2. Peak-normalize to `-1.0…-1.5 dB` and apply a gentle fade-in (`1.5 ms`) + trailing fade-out to eliminate clicks.
3. **Cross-browser format split (Safari/WebKit safe — never serve raw `.ogg` to Web Audio):**
   - Short transients, UI clicks, and percussion (`≤ 0.45 s`) → `44.1 kHz mono 16-bit .wav` (`0 ms` codec priming delay).
   - Longer notes and tails (`> 0.45 s`) → `44.1 kHz mono .mp3 128k` (compact payload, ~1 MB per act).
4. **Mandatory DFT/FFT `f0` pitch measurement** on every tonal sample before recording `baseMidi`. Sample packs like VSCO-2-CE frequently shift octaves (`C3` vs `C4`) — never trust the filename alone.

## 3. Cohesive Room Mix & Groove

- **Shared room + compressor:** route `sfxBus` and `grooveBus` → `masterBus` → `DynamicsCompressorNode` (e.g., `threshold -14`, `knee 12`, `ratio 3`, `attack 0.004`, `release 0.14`) → `ctx.destination`.
  - Send `12–22%` to a short deterministic lowpass room impulse (`ConvolverNode`, `0.30–0.40 s`, 3 early reflections + smoothed lowpass tail with **zero hiss**) followed by a `lowpass 2400 Hz` filter.
- **Organic variation (avoid machine-gunning):** 2–3 round-robin takes + `±2–5%` micro-pitch jitter on clicks, cards, and steps; on `hover`, add a `~40 ms` cooldown and subtle 4-step pitch lift.
- **Smart rhythm snapping:**
  - UI clicks (`hover`, `select`, `planSet`, `buySlot`) trigger **immediately (`0 ms` lag)**.
  - Cascades, safe unlocks, fanfares, and `rankReveal` align to `beatSec` subdivisions (`beatSec / 8`, `beatSec / 6`) and gently snap to the nearest `1/16` beat when within `≤ 45 ms`.
- **Groove states:** distinct `idle` / `plan` / `turn` layers + tension stages + instant groove break on failure (`busted`) and soft ducking under major stings.

## 4. Anti-Excuse Table

| Common Excuse | Hard Rule |
| --- | --- |
| "Short on time, I'll synthesize everything in one JS file" | That produces harsh cheap audio and rewrites. A CC0 download + `ffmpeg` conversion script takes 1–2 minutes and yields ~1 MB of rich real sound |
| "No external assets / zero-dependency constraint" | Static `.wav`/`.mp3` files under `assets/audio/` are local project assets, not npm dependencies. Keep `preload()` idempotent |
| "A `triangle` chirp or `sine` chord is fine for `select` / `buySlot`" | Players hear UI sounds hundreds of times. Use real chips, cards, coins, or keys with round-robin |
| "Use a `white-noise` buffer for brushes and percussion" | White noise sounds like digital hiss. Use recorded `kick`, `rimshot`, and `claves` from VSCO-2-CE |
| "Ship raw `.ogg` files to skip conversion" | Safari/WebKit breaks or stalls on `.ogg` in Web Audio. Convert via `ffmpeg` to `.wav` (`≤ 0.45 s`) and `.mp3` (`> 0.45 s`) |
| "The filename already says `D1` / `D4`" | Pack names are often off by an octave (`C3` vs `C4`). Measure `f0` with DFT/FFT or bass and brass will clash out of tune |
| "Clicking buttons in a browser is enough testing" | That easily misses `filter.connect(destination)` bypassing an envelope and spiking `> 0 dBFS`. Run the DFS audio-graph test first |

## 5. Red Flags — STOP & Fix

Stop and rework immediately if any of these appear in plan or code:
- `createOscillator` driving `select`, `buySlot`, `glassBreak`, `victory`, `busted`, or groove tracks;
- `noiseBuffer` / white noise synthesizing hi-hats, rimshots, rides, or card snaps;
- `filter.connect(ctx.destination)` bypassing a `GainNode` envelope;
- Missing `ConvolverNode` room glue, round-robin variation, or `CREDITS.txt`.

## 6. Required Verification Before Handoff

1. **Syntax & manifest check:** `node --input-type=module --check < src/audio.js`; every manifest file exists on disk and is non-empty.
2. **DFS Web Audio graph test (all SFX and groove states/stages):**
   - Every path from any `OscillatorNode` or `AudioBufferSourceNode` to `ctx.destination` passes through an envelope `GainNode` (`peak ≤ 0.45`, final level `≤ 0.01`, zero bypasses).
   - With samples loaded: **`0` fallback oscillators triggered**.
3. **Browser smoke check:** `0` console errors, `0` HTTP 404 responses, and `0` `decodeAudioData` errors across all samples.
4. **Minimal listening workbench (`assets/audio/sound-desk.html`):** Clean uncluttered controls (following `ux-declutter`, `ux-copy-flow`, and `ux-text-wrap`) with groove/stage toggles, beat indicator, and effect tags (`breaks groove`, `ducks groove`, `resumes playback`) so a human can audition every sound and tune the mix fast.
