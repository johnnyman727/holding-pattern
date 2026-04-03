# Phase 1: The Playable Core -- Design Document

*A single level that proves the game is fun and the concept works.*

---

## Stack & Approach

- **Renderer:** Pixi.js (GPU-accelerated WebGL, Canvas fallback) for all game rendering via its Graphics API (vector-style drawing)
- **Game logic:** Vanilla JS with ES modules, no build step (`<script type="module">`)
- **HUD:** CSS-styled HTML overlay on top of the Pixi canvas -- crisp text at any resolution, easy to extend for memos/tickers in later phases
- **Audio:** Web Audio API -- programmatic tones for alerts, pre-loaded buffers for ambient/crash/chatter
- **No backend, no framework, no build tooling**

---

## Project Structure

```
holding-pattern/
  index.html              # Entry point, loads Pixi via CDN + ES modules
  style.css               # HUD overlay styling (government terminal aesthetic)
  src/
    main.js               # Boot Pixi app, initialize game, start loop
    game.js               # Game state machine (menu -> playing -> crash -> win/lose)
    airport.js            # Airport layout (runways, spawn points, gates, positions)
    aircraft.js           # Aircraft class (state machine, position, heading, speed)
    renderer.js           # Draws all game objects via Pixi Graphics API
    input.js              # Click handling: select aircraft, assign runway, clear takeoff
    collision.js          # Runway conflict detection, proximity/near-miss checks
    spawner.js            # Aircraft spawn timing, difficulty ramp curve
    hud.js                # Updates DOM-based HUD elements
    audio.js              # Web Audio API manager
    crash.js              # Crash sequence controller (flash, shake, debris, counter drop)
    constants.js          # All tuning values (speeds, timings, spawn rates, colors)
  assets/
    audio/                # Ambient hum, radio chatter loop, crash boom samples
```

---

## Airport Layout

Simplified 2-runway parallel configuration:

- **Runway 27L/9R** (left) -- primarily arrivals
- **Runway 27R/9L** (right) -- primarily departures
- Both runways usable for either operation (player choice)
- 4 arrival spawn points at screen edges (N, S, E, W)
- 4 departure gates along the bottom of the screen
- Simple taxiway connecting runways to gates (visual only in Phase 1 -- planes vanish after landing)

---

## Aircraft Behavior

### States
```
Arrivals:  approaching -> [holding] -> assigned -> landing -> landed -> (removed)
Departures: at_gate -> cleared -> takeoff_roll -> departed -> (removed)
```

### Movement
- All aircraft move at uniform speed in Phase 1
- Arrivals spawn at screen edges, fly straight toward airport center
- Unassigned arrivals that reach the airport enter a holding pattern (circular cyan orbit)
- Assigned arrivals turn toward runway, align with approach path, land (~3s runway occupation)
- Cleared departures move to nearest runway, occupy it (~3s), fly off-screen

### Data Tags
Each aircraft displays: callsign (e.g. "UAL 447"), aircraft type (e.g. "737"), passenger count (randomized 50-250)

---

## Interaction Model

1. **Click aircraft** -> selection ring appears, available runways highlight
2. **Click runway** -> aircraft assigned, dotted approach path drawn, plane begins approach
3. **Click departure at gate** -> cleared for takeoff, begins taxi/roll
4. **Right-click or click empty space** -> deselect
5. **Conflict feedback** -> if assigning to an occupied runway, both aircraft + runway flash amber as warning (assignment still allowed -- player's choice to risk it)

---

## Collision Detection

Collisions occur when two aircraft occupy the same runway simultaneously. Checked every frame:
- Compare all aircraft in states `landing`, `takeoff_roll`, or `on_runway`
- If two share the same runway with overlapping occupancy -> collision -> crash sequence

Near-misses: aircraft paths intersecting within proximity threshold trigger warning effects but no crash.

---

## Win/Lose Conditions

- **Win:** Survive 5 minutes AND land at least 15 planes without a collision
- **Lose:** Any collision = crash = level over
- **Difficulty ramp:** Spawn interval starts at 8 seconds, decreases to 3 seconds by minute 4. Departures begin queuing at minute 1.

---

## Scoring

- **Lives Saved:** Increments by passenger count on each safe landing. Running total displayed in HUD.
- **Safety Grade:** Starts CLEAN. Degrades with near-misses: CLEAN -> C -> B -> A. Displayed in HUD with color coding (green -> yellow -> orange -> red).

---

## Visual Design

All rendering via Pixi Graphics API (vector primitives, no sprites).

### Color Palette
| Element | Color |
|---------|-------|
| Background | `#0a0e1a` |
| Runways | `#3a4a5c` with `#c8d0dc` dashed center lines |
| Active aircraft | `#00ff88` chevrons |
| Holding aircraft | `#00ccff` pulsing |
| Selected aircraft | White ring, pulsing |
| Approach paths | Dotted `#00ff88` lines |
| Conflict warnings | Flashing `#ff8800` |
| Departures (at gate) | Dimmed `#00ff88` |

### HUD (CSS Overlay)
- **Top bar:** Airport code "KGEN" | Clock | Timer (counting to 5:00) | Planes landed counter
- **Right panel:** Arrivals queue + Departures queue. Each entry shows callsign, type, passenger count. Holding aircraft show time-in-hold (red after 60s).
- **Bottom left:** Lives Saved counter (green)
- **Bottom right:** Safety Grade badge
- **Typography:** JetBrains Mono (monospace). Dark panel backgrounds, thin borders, semi-transparent.

---

## Crash Sequence (Phase 1 -- Impactful Placeholder)

1. **Impact (0-0.5s):** White screen flash (2 frames) -> violent jagged screen shake -> orange-red fireball expanding from collision point
2. **Debris (0.5-2s):** Aircraft shatter into 8-12 vector fragments scattering with simple physics
3. **Counter drop (1-3s):** Lives Saved ticks DOWN by combined passenger count. Each tick audible. Counter turns red.
4. **Fade to black (3-5s):** Screen dims. All audio cuts. 2 seconds of silence.
5. **Level Over (5s+):** Dark screen, final lives lost count held for 3 seconds, then "LEVEL FAILED" with retry option.

### Near-Miss Effects
- Both aircraft flash red, amber warning diamond between them
- Sharp alarm tone
- Close-call counter increments
- Brief time dilation (0.5s at 50% speed)

---

## Audio Design

Web Audio API with pre-loaded buffers and programmatic oscillators.

### Sound Inventory
| Sound | Type | Notes |
|-------|------|-------|
| Ambient hum | Loop | Low electronics drone, always playing |
| Radio chatter | Loop | Background pilot/controller voices, radio-filtered |
| Click/select | SFX | Short click, pitch-varied |
| Runway assign | SFX | Ascending two-tone confirmation |
| Takeoff clearance | SFX | Similar confirmation, different pitch |
| Landing success | SFX | Brief chime + counter tick |
| Holding warning | SFX | Periodic gentle ping |
| Conflict alarm | SFX | Sharp piercing alert |
| Crash boom | SFX | Deep concussive bass hit |
| Crash debris | SFX | Metal/crunch layered with boom |
| Counter tick-down | SFX | Rapid subtle clicks |
| Silence | Programmatic | Stop all audio for 2s post-crash |
| Heartbeat | Oscillator | Tempo scales with active aircraft count |

### Architecture
- `AudioManager` class wrapping Web Audio API
- Master gain + separate gain nodes for ambient, SFX, music
- Heartbeat generated via oscillator (tempo tied to traffic density)
- Audio context created on first user click (autoplay policy)

---

## What's Explicitly NOT in Phase 1

- No ground vehicles or crossing clearance
- No frequency switching or radio tabs
- No staffing cuts or equipment failures
- No memos, news ticker, or satire systems
- No weather
- No fatigue mechanics
- No blame screen (simplified level-over screen instead)
- No campaign levels (single generic airport)
- No multiplayer

---

## Success Criteria

Phase 1 is done when: "You can show someone the game for 2 minutes and they say 'this is stressful and I want to keep playing.'"
