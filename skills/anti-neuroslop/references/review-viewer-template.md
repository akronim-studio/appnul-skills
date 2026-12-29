# Standalone HTML Review Workbench (`neuroslop-review.html`)

Use this blueprint during Mode 2 (`"neuroslop"` / `"нейрослоп"`) to produce a single, zero-dependency local HTML file that opens cleanly in any browser and works across Cursor, Claude Code, Codex, Windsurf, and Antigravity.

## Required Layout

1. **Single self-contained file:** Inline all CSS and JS, embed `BEFORE` screenshots as compressed base64 WebP/JPEG data URIs, and avoid external font/CDN URLs so the file works offline.
2. **Sticky top toolbar (`height: 52px`):**
   - Left: compact title (`Redesign Review`) + tab buttons: `Overview`, `Option 1`, `Option 2`, `Option 3`, `Option 4`.
   - Right: viewport toggle buttons `1440px` | `390px` (applies to Option tabs; disables gracefully or scales cleanly on Overview).
3. **Overview tab (`★ Start Here`):**
   - Left column: the real `BEFORE` screenshot/crop with numbered red defect pins (`1`, `2`, `3`, ...).
   - Right column: matching short numbered list (`What hurts → How this redesign fixes it`), followed by a compact 3–4 card index naming each Option's structure, real benchmark, and trade-off in 1 line.
4. **Option 1..4 tabs (strict CSS isolation):**
   - Render each option inside its own `<iframe sandbox="allow-scripts" srcdoc="...">` sized to `1440px` or `390px` (scaled smoothly to fit the browser window while preserving real CSS media queries inside the iframe!).
   - Inside every option, wire real interactive states (tabs, filters, sliders, drawers, hover states) so the user evaluates how the layout behaves, not just a dead picture.
5. **Bottom hint bar (optional, 1 line):** `Pick 1, 2, 3, or 4 in chat — production code is untouched until you choose.`

## Minimal Skeleton

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Anti-Neuroslop Redesign Review</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0b0d;
      --bar: #121216;
      --line: rgba(255, 255, 255, 0.1);
      --ink: #f4f4f5;
      --muted: #a1a1aa;
      --accent: #10b981;
      --bad: #ef4444;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font: 14px/1.5 system-ui, -apple-system, sans-serif; }
    .bar {
      position: sticky; top: 0; z-index: 20; height: 52px; padding: 0 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      background: var(--bar); border-bottom: 1px solid var(--line);
    }
    .tabs, .vp { display: flex; gap: 6px; overflow-x: auto; }
    button {
      border: 1px solid var(--line); background: transparent; color: var(--muted);
      padding: 6px 12px; border-radius: 6px; font: inherit; cursor: pointer; white-space: nowrap;
    }
    button[aria-selected="true"], button[aria-pressed="true"] {
      background: var(--ink); color: var(--bg); border-color: var(--ink); font-weight: 600;
    }
    .stage { display: flex; justify-content: center; padding: 24px 16px 48px; min-height: calc(100vh - 52px); }
    .frame-wrap { width: 1440px; max-width: 100%; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: #000; }
    .frame-wrap.mobile { width: 390px; }
    iframe { display: block; width: 100%; height: 844px; border: 0; background: #000; }
    [hidden] { display: none !important; }
  </style>
</head>
<body>
  <header class="bar">
    <nav class="tabs" role="tablist">
      <button role="tab" data-tab="overview" aria-selected="true">Overview</button>
      <button role="tab" data-tab="opt1" aria-selected="false">1 · Direction A</button>
      <button role="tab" data-tab="opt2" aria-selected="false">2 · Direction B</button>
      <button role="tab" data-tab="opt3" aria-selected="false">3 · Direction C</button>
      <button role="tab" data-tab="opt4" aria-selected="false">4 · Direction D</button>
    </nav>
    <div class="vp">
      <button data-vp="desktop" aria-pressed="true">1440px</button>
      <button data-vp="mobile" aria-pressed="false">390px</button>
    </div>
  </header>

  <main class="stage">
    <section data-panel="overview">
      <!-- Real BEFORE screenshot + numbered defect pins + 1-line summary per option -->
    </section>
    <section data-panel="opt1" class="frame-wrap" hidden><iframe title="Option 1" sandbox="allow-scripts"></iframe></section>
    <section data-panel="opt2" class="frame-wrap" hidden><iframe title="Option 2" sandbox="allow-scripts"></iframe></section>
    <section data-panel="opt3" class="frame-wrap" hidden><iframe title="Option 3" sandbox="allow-scripts"></iframe></section>
    <section data-panel="opt4" class="frame-wrap" hidden><iframe title="Option 4" sandbox="allow-scripts"></iframe></section>
  </main>

  <script>
    // Populate iframe.srcdoc from template strings for opt1..opt4,
    // toggle [hidden] on tab change, and toggle .mobile on .frame-wrap for 390px inspection.
  </script>
</body>
</html>
```

## Quality Gate

- Confirm `srcdoc` iframes render cleanly with zero console errors at both `1440px` and `390px`.
- Verify every Option actually looks and structures content differently (e.g., split rail vs editorial ledger vs dark canvas vs open sheet), not just a recolored copy of Option 1.
- Never overwrite production app files while generating this review file.
