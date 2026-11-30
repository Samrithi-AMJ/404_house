# The Bolt House: an entry for the 404 Hackathon on haX.baby.

A haunted nut-sorting 404 experience built entirely with vanilla web standards. When a traveler navigates to a missing path, they enter an abandoned mechanical machine bay where unmapped routes rattle loose on iron bolts.

---

## Hackathon Details

- **Event:** 404 Hackathon
- **Platform:** haX.baby
- **Project Name:** The Bolt House
- **World:** Haunted
- **Team:** [Cosmic Byte]
- **Submission Date:** 30 Nov 2026

*Note: haX.baby is the hackathon event platform. The project is "The Bolt House".*

---

## Concept & World

In "The Bolt House", severed web routes are physical machines whose fastening nuts shook loose in an abandoned machine room. The visitor's URL determines the machine unit name, layout, and last recorded dispatch logs.

To restore order, the traveler sorts nuts onto bolts across 12 escalating tiers. Shrouded nuts hide their colors until exposed, a burning tallow candle monitors the room's light, and cursed spindles threaten to shuffle unseen hardware. Solving all twelve tiers grounds the circuit, turns on the machine's green indicator lamp, and unlocks the harbor path home.

---

## Tech Stack & Architecture

- **Core:** Semantic HTML5, CSS custom properties, vanilla ES modules (no frameworks, no bundlers, zero external dependencies).
- **Audio:** Web Audio API synthesizer (silent by default, requires explicit user interaction).
- **PRNG:** Mulberry32 32-bit generator seeded from `location.pathname` for deterministic and reproducible puzzle generation.
- **Solver:** Breadth-first search solver with state symmetry pruning ensuring 100% solvability across all generated boards.
- **Routing:** Levenshtein distance and prefix matcher suggesting valid paths like `/about/`.
- **Payload:** Entire application payload is under 100 KB uncompressed.

---

## Local Development & Testing

### 1. Start the Local Server
```bash
node scripts/serve.js
# Or via npm:
npm start
```
The server listens at `http://localhost:8788`. Real files return HTTP 200, while unmatched paths return HTTP 404 serving `404.html`.

### 2. Run the Verification Script
```bash
# Using Node:
node scripts/check-404.js

# Or using Bash / cURL:
bash scripts/check-404.sh http://localhost:8788
```
This tests:
- HTTP 200 on `/` and `/about/`
- HTTP 404 on `/ghost`, `/deep/lost/page`, `/a/b/c/d/e`, `/weird%20path`, `/ghost/`
- Presence of the Home escape link (`href="/"`)
- All linked `.css` and `.js` assets returning HTTP 200
- Event attribution rules and title constraints

### 3. Run the Solver Unit Test Suite
```bash
node tests/solver.test.js
```
Generates and proves 100% solvability for all 12 levels across 25 distinct URL seeds (300 total configurations) and validates Hanoi size constraints.

---

## 404 Routing Setup

### Netlify Deployment (Primary)
- Root-level `404.html` is automatically served by Netlify with HTTP 404 for any unmatched route.
- `netlify.toml` contains only `[build] publish = "."`.
- **CRITICAL:** No SPA catch-all rewrites (`/* /index.html 200`) exist in `_redirects` or `netlify.toml`.
- **CRITICAL:** No Service Worker is registered, ensuring the browser never masks a genuine 404 into a 200.
- All asset URLs in `404.html` are root-absolute (`/css/style.css`, `/js/main.js`), preventing broken paths on deeply nested routes like `/deep/lost/page`.

### Cloudflare Pages Deployment
- Cloudflare Pages natively supports custom 404 pages via root-level `/404.html` with real HTTP status 404 without redirect.

---

## Accessibility & Performance

- **WCAG AA Contrast:** Strict color pairing ensures > 4.5:1 contrast for body copy and > 13:1 for phosphor highlights against the cabinet background.
- **Dual Signal System:** Nut colors are accompanied by distinct engraved glyphs (moon, key, eye, bell, flame, spiral, candle, cog). A "High-contrast symbols" toggle further enlarges engravings.
- **Screen Reader Support:** Semantic landmarks (`header`, `main`, `footer`), `aria-live="polite"` announcements for lifts, drops, unveils, cursed tremors, and wins.
- **Keyboard Navigation:** Full support with arrow keys, Tab, Enter/Space, Esc, U (undo), R (restart), and H (hint).
- **Calm Mode:** Disables the candle timer for stress-free exploration.
- **Motion Reduction:** Gracefully respects `prefers-reduced-motion` by disabling tremors, flickers, and animations.
- **Zero Layout Thrash:** Animations use GPU-accelerated transforms; timers pause when document visibility is hidden.
- **Responsive:** Scales cleanly down to 360px mobile viewports without horizontal scrolling.

---

## Level Progression Matrix

| Level | Colors | Bolts | Capacity | Hidden Depth | Special Mechanics | Candle |
|:---:|:---:|:---:|:---:|:---:|:---|:---:|
| **L1** | 3 | 5 | 3 | 0 | Tutorial introduction | None |
| **L2** | 4 | 6 | 4 | 0 | Standard sort | None |
| **L3** | 5 | 7 | 4 | 1 | Bottom nut shrouded | None |
| **L4** | 5 | 7 | 4 | 2 | Candle countdown introduced | 150s |
| **L5** | 6 | 8 | 4 | 2 | Tighter rack capacity | 140s |
| **L6** | 6 | 8 | 4 | 3 | Cursed bolt introduced | 130s |
| **L7** | 4 | 6 | 3 | 1 | Hanoi rules (S/M/L sizes) | 120s |
| **L8** | 5 | 7 | 3 | 2 | Hanoi sorting under mist | 110s |
| **L9** | 6 | 8 | 4 | 3 | Rusted bolt (unlocks on 1st completion) | 105s |
| **L10** | 7 | 9 | 4 | 3 | Complex multi-spindle array | 95s |
| **L11** | 6 | 8 | 3 | 2 | Hanoi sizes + cursed bolt | 90s |
| **L12** | 8 | 10 | 4 | 3 | Finale: fogged spindle + full repair | 90s |

---

## Secret for the Curious

Visitors can discover the hidden keeper's transmission tag (`KEEPER-0404`) by:
1. Typing the word `keeper` on any keyboard, or
2. Tapping the inspection lamp on the header panel 3 times.

---

## AI Disclosure

Built with [LIST EVERY AI TOOL I USED] for [WHAT EACH HELPED WITH]. Concept direction, selection, testing and review by [TEAM NAMES].

---

## License

MIT License. See [LICENSE](LICENSE) for details.
