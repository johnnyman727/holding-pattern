# Phase 1: Playable Core Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a single playable level where planes arrive, you click to assign runways, planes land/depart, and collisions end the game -- proving the core loop is fun and stressful.

**Architecture:** Pixi.js renders the radar view via its Graphics API (vector primitives, no sprites). Game logic is vanilla JS with ES modules. HUD is a CSS overlay on top of the canvas for crisp text. Audio uses Web Audio API with programmatic oscillators and pre-loaded buffers. No build step -- served via any static file server.

**Tech Stack:** Pixi.js v8 (CDN), vanilla JS (ES modules), Web Audio API, CSS (HUD overlay), JetBrains Mono (Google Fonts)

**Reference docs:**
- Design: `docs/plans/2026-04-02-phase1-playable-core-design.md`
- Game design: `GAME_DESIGN.md`
- Visual style: `VISUAL_STYLE_GUIDE.md`
- Dev phases: `DEVELOPMENT_PHASES.md`

---

### Task 1: Project Scaffolding

**Files:**
- Create: `holding-pattern/index.html`
- Create: `holding-pattern/style.css`
- Create: `holding-pattern/src/constants.js`
- Create: `holding-pattern/src/main.js`

**Step 1: Create directory structure**

```bash
mkdir -p holding-pattern/src holding-pattern/assets/audio
```

**Step 2: Create index.html**

Create `holding-pattern/index.html` -- the entry point. Loads Pixi.js v8 from CDN, imports JetBrains Mono from Google Fonts, includes style.css, and loads `src/main.js` as module. The HTML body contains:
- A `<div id="game-container">` that will hold the Pixi canvas
- A `<div id="hud">` overlay (empty for now, populated in Task 10)
- A `<div id="start-screen">` with game title "HOLDING PATTERN" and a "BEGIN SHIFT" button

**Step 3: Create style.css**

Create `holding-pattern/style.css` with:
- Full-viewport game container, no scroll, black background
- HUD overlay positioned absolute over canvas, pointer-events: none (with pointer-events: auto on interactive children)
- JetBrains Mono as the font family throughout
- Start screen centered, styled as a government terminal boot sequence
- Color variables matching the design palette:
  - `--bg: #0a0e1a`
  - `--runway: #3a4a5c`
  - `--runway-marking: #c8d0dc`
  - `--aircraft-active: #00ff88`
  - `--aircraft-holding: #00ccff`
  - `--warning: #ff8800`
  - `--danger: #ff2200`
  - `--hud-bg: rgba(10, 14, 26, 0.85)`
  - `--hud-border: rgba(58, 74, 92, 0.6)`
  - `--text-primary: #c8d0dc`
  - `--text-green: #00ff88`

**Step 4: Create constants.js**

Create `holding-pattern/src/constants.js` exporting all tuning values:
- `COLORS` object matching the CSS variables (as hex numbers for Pixi: `0x0a0e1a`, etc.)
- `AIRCRAFT_SPEED`: 120 (pixels per second)
- `LANDING_DURATION`: 3000 (ms runway occupation)
- `TAKEOFF_DURATION`: 3000 (ms)
- `SPAWN_INTERVAL_START`: 8000 (ms)
- `SPAWN_INTERVAL_MIN`: 3000 (ms)
- `SPAWN_RAMP_DURATION`: 240000 (ms, 4 minutes to reach min interval)
- `DEPARTURE_START_TIME`: 60000 (ms, departures begin at 1 min)
- `LEVEL_DURATION`: 300000 (ms, 5 minutes)
- `REQUIRED_LANDINGS`: 15
- `HOLDING_RADIUS`: 40 (px, orbit radius)
- `HOLDING_SPEED`: 1.5 (radians per second)
- `HOLDING_ZONE_DISTANCE`: 200 (px from center, triggers holding)
- `NEAR_MISS_DISTANCE`: 80 (px)
- `PASSENGER_RANGE`: [50, 250]
- `GAME_WIDTH`: 1200
- `GAME_HEIGHT`: 800

**Step 5: Create main.js (boot only)**

Create `holding-pattern/src/main.js` that:
- Imports Pixi from the global (loaded via CDN script tag)
- Creates a Pixi Application with `width: GAME_WIDTH, height: GAME_HEIGHT, background: COLORS.BG, antialias: true`
- Appends the canvas to `#game-container`
- Logs "Holding Pattern initialized" to console

**Step 6: Verify and commit**

Open `holding-pattern/index.html` in browser (via local server). Should see: dark navy canvas filling the container, start screen overlay, "HOLDING PATTERN" title. Console shows init message.

```bash
git add holding-pattern/
git commit -m "feat: project scaffolding with Pixi.js canvas and start screen"
```

---

### Task 2: Airport Layout & Rendering

**Files:**
- Create: `holding-pattern/src/airport.js`
- Create: `holding-pattern/src/renderer.js`
- Modify: `holding-pattern/src/main.js`

**Step 1: Create airport.js**

Create `holding-pattern/src/airport.js` exporting an `Airport` class/object that defines:
- Two parallel runways with positions, dimensions, and labels:
  - Runway 27L/9R: x=350, y=280 to y=520 (vertical orientation), width=20
  - Runway 27R/9L: x=550, y=280 to y=520, width=20
  - (Runways run top-to-bottom so approaches come from top/sides)
- Actually, reconsider: standard ATC radar shows runways as horizontal strips. Let's orient them:
  - Runway 27L: centerY=340, from x=300 to x=700, width=16
  - Runway 27R: centerY=460, from x=300 to x=700, width=16
- Runway data: `{ id, label, x1, y1, x2, y2, width, thresholdLeft: {x,y}, thresholdRight: {x,y}, occupied: false, occupiedBy: null }`
- 4 spawn points: `{ id: 'N', x: 600, y: -30 }`, `{ id: 'S', x: 600, y: GAME_HEIGHT+30 }`, `{ id: 'E', x: GAME_WIDTH+30, y: 400 }`, `{ id: 'W', x: -30, y: 400 }` (offscreen edges)
- Airport center: `{ x: 500, y: 400 }`
- 4 departure gates along bottom: `{ id: 'G1', x: 350, y: 620 }`, `{ id: 'G2', x: 450, y: 620 }`, `{ id: 'G3', x: 550, y: 620 }`, `{ id: 'G4', x: 650, y: 620 }`
- Each gate has an `occupied: false` flag and `aircraft: null` reference
- Method `getAvailableGate()` returns first unoccupied gate or null
- Method `getRunwayById(id)` returns runway object

**Step 2: Create renderer.js**

Create `holding-pattern/src/renderer.js` exporting a `Renderer` class that:
- Takes the Pixi app stage in constructor
- Creates layer containers (bottom to top): `runwayLayer`, `pathLayer`, `aircraftLayer`, `effectsLayer`
- `drawAirport(airport)`: draws both runways as filled rectangles (`COLORS.RUNWAY`), dashed white center lines (`COLORS.RUNWAY_MARKING`), runway number labels at each end (using Pixi Text with monospace font), and gate positions as small rectangles
- `drawRunwayHighlight(runway, color)`: highlights a runway with a colored outline (for selection/conflict feedback)
- `clear()`: clears dynamic layers (paths, effects)

**Step 3: Wire up in main.js**

Update `holding-pattern/src/main.js` to:
- Import `Airport` and `Renderer`
- Create airport instance
- Create renderer instance with `app.stage`
- Call `renderer.drawAirport(airport)` once
- Start screen "BEGIN SHIFT" button hides the start screen overlay

**Step 4: Verify and commit**

Browser should show: dark background, two horizontal runways with dashed center lines, runway labels, gate squares at the bottom. The radar view aesthetic should be immediately recognizable.

```bash
git add -A && git commit -m "feat: airport layout with two runways, gates, and radar-style rendering"
```

---

### Task 3: Aircraft Class & State Machine

**Files:**
- Create: `holding-pattern/src/aircraft.js`

**Step 1: Create aircraft.js**

Create `holding-pattern/src/aircraft.js` exporting an `Aircraft` class:

**Properties:**
- `id`: unique incremented integer
- `callsign`: string (e.g. "UAL 447") -- generated from airline codes + random 3-digit number
- `type`: string (e.g. "737", "A320", "CRJ-900") -- random from a list
- `passengers`: number (random 50-250)
- `x`, `y`: current position
- `heading`: angle in radians (direction of travel)
- `speed`: from constants
- `state`: one of `'approaching'`, `'holding'`, `'assigned'`, `'landing'`, `'landed'`, `'at_gate'`, `'cleared'`, `'takeoff_roll'`, `'departed'`, `'removed'`
- `isArrival`: boolean
- `assignedRunway`: null or runway object
- `holdingAngle`: current angle in holding orbit (for holding state)
- `holdingCenter`: {x, y} where the holding orbit is centered
- `stateTimer`: ms counter for timed states (landing duration, takeoff duration)
- `holdingTime`: ms spent in holding (for HUD display)
- `selected`: boolean

**Static data:**
- `AIRLINE_CODES`: `['UAL', 'DAL', 'AAL', 'SWA', 'JBU', 'ASA', 'NKS', 'FFT', 'SKW', 'RPA']`
- `AIRCRAFT_TYPES`: `['737', '738', 'A320', 'A321', 'E175', 'CRJ-900', '757', '767']`

**Methods:**
- `static createArrival(spawnPoint)`: factory that creates an approaching aircraft at the spawn point, heading toward airport center
- `static createDeparture(gate)`: factory that creates an at_gate aircraft at the gate position
- `update(dt)`: advances position/state based on current state and delta time:
  - `approaching`: move along heading at speed. If within `HOLDING_ZONE_DISTANCE` of airport center and no runway assigned, transition to `holding`
  - `holding`: orbit in a circle around `holdingCenter`, increment `holdingTime`
  - `assigned`: turn toward assigned runway threshold, move at speed. When within 20px of threshold, transition to `landing`
  - `landing`: move along runway (threshold to other end), decrement `stateTimer`. When timer hits 0, transition to `landed`, then immediately to `removed`
  - `at_gate`: stationary, waiting for player click
  - `cleared`: move toward nearest runway threshold. When within 20px, transition to `takeoff_roll`
  - `takeoff_roll`: move along runway, decrement `stateTimer`. When timer hits 0, transition to `departed`, continue moving off-screen, then `removed`
- `assignRunway(runway)`: sets `assignedRunway`, transitions to `assigned` state
- `clearForTakeoff()`: transitions from `at_gate` to `cleared`
- `getHeadingTo(targetX, targetY)`: calculates angle from current position to target
- `isOnRunway()`: returns true if state is `landing` or `takeoff_roll`
- `isActive()`: returns true if not `removed`

**Step 2: Verify module imports**

Temporarily import Aircraft in main.js, create a test arrival, log it to console. Verify callsign format and initial state.

**Step 3: Commit**

```bash
git add holding-pattern/src/aircraft.js && git commit -m "feat: Aircraft class with state machine and movement logic"
```

---

### Task 4: Aircraft Rendering

**Files:**
- Modify: `holding-pattern/src/renderer.js`

**Step 1: Add aircraft drawing to renderer**

Add to `Renderer`:

- `drawAircraft(aircraft)`: draws a single aircraft based on its state:
  - **Chevron shape**: small triangle/chevron (12px) rotated to match heading. Color based on state:
    - `approaching`/`assigned`/`landing`/`takeoff_roll`/`departed`: `COLORS.AIRCRAFT_ACTIVE` (#00ff88)
    - `holding`: `COLORS.AIRCRAFT_HOLDING` (#00ccff), with pulsing alpha (sin wave)
    - `at_gate`: `COLORS.AIRCRAFT_ACTIVE` at 50% alpha
  - **Data tag**: Pixi Text next to the chevron showing callsign + type (e.g. "UAL 447 737"). White text, small monospace font (10px). Offset to avoid overlapping the chevron.
  - **Selection ring**: if `aircraft.selected`, draw a pulsing white circle around the chevron
  - **Holding orbit**: if `holding`, draw a dashed cyan circle showing the orbit path

- `drawApproachPath(aircraft)`: if aircraft is in `assigned` state, draw a dotted green line from aircraft position to the assigned runway threshold

- `updateAircraft(aircraftList)`: clears the aircraft layer, then calls `drawAircraft` and optionally `drawApproachPath` for each active aircraft

**Step 2: Verify and commit**

No visible change yet until spawner exists, but we can test by manually creating aircraft in main.js and rendering them.

```bash
git add holding-pattern/src/renderer.js && git commit -m "feat: aircraft rendering with chevrons, data tags, and approach paths"
```

---

### Task 5: Spawner & Game Loop

**Files:**
- Create: `holding-pattern/src/spawner.js`
- Create: `holding-pattern/src/game.js`
- Modify: `holding-pattern/src/main.js`

**Step 1: Create spawner.js**

Create `holding-pattern/src/spawner.js` exporting a `Spawner` class:

- `constructor(airport)`: stores airport reference, initializes timers
- `spawnTimer`: ms since last arrival spawn
- `departureTimer`: ms since last departure spawn
- `getSpawnInterval(elapsed)`: returns current interval based on linear interpolation from `SPAWN_INTERVAL_START` to `SPAWN_INTERVAL_MIN` over `SPAWN_RAMP_DURATION`
- `update(dt, elapsed, aircraftList)`:
  - Increment `spawnTimer` by dt
  - If `spawnTimer >= getSpawnInterval(elapsed)`:
    - Pick a random spawn point from airport
    - Create arrival via `Aircraft.createArrival(spawnPoint)`
    - Push to aircraftList
    - Reset spawnTimer
  - If `elapsed >= DEPARTURE_START_TIME`:
    - Increment `departureTimer` by dt
    - If `departureTimer >= getSpawnInterval(elapsed) * 1.5` (departures slightly less frequent):
      - Get available gate from airport
      - If gate available, create departure via `Aircraft.createDeparture(gate)`, mark gate occupied
      - Push to aircraftList
      - Reset departureTimer

**Step 2: Create game.js**

Create `holding-pattern/src/game.js` exporting a `Game` class:

- **States:** `'menu'`, `'playing'`, `'crash'`, `'win'`, `'lose'`
- `constructor(app, airport, renderer)`: stores references, initializes:
  - `state`: `'menu'`
  - `aircraft`: [] (all active aircraft)
  - `spawner`: new Spawner(airport)
  - `elapsed`: 0 (ms since level start)
  - `livesSaved`: 0
  - `planesLanded`: 0
  - `nearMisses`: 0
  - `selectedAircraft`: null
- `start()`: sets state to `'playing'`, resets all counters, starts the Pixi ticker callback
- `update(dt)`: the main game loop tick (dt in ms):
  - If state !== `'playing'`, return
  - Increment `elapsed` by dt
  - Call `spawner.update(dt, elapsed, aircraft)`
  - Update each aircraft: `aircraft.forEach(a => a.update(dt))`
  - Remove aircraft with state `'removed'`
  - Call `renderer.updateAircraft(aircraft)`
  - Check win condition: `elapsed >= LEVEL_DURATION && planesLanded >= REQUIRED_LANDINGS`
  - (Collision detection added in Task 8)
- `onAircraftLanded(aircraft)`: increment `planesLanded`, add `aircraft.passengers` to `livesSaved`
- `selectAircraft(aircraft)`: set `selectedAircraft`, mark aircraft as selected
- `deselectAll()`: clear selection

**Step 3: Wire up in main.js**

Update main.js:
- Create Game instance with app, airport, renderer
- "BEGIN SHIFT" button calls `game.start()`
- Register Pixi ticker: `app.ticker.add((ticker) => game.update(ticker.deltaMS))`

**Step 4: Verify and commit**

Browser: click "BEGIN SHIFT". Planes should spawn at screen edges, fly toward center, enter holding patterns. No interaction yet -- just watching the radar fill up. This should already feel like something.

```bash
git add -A && git commit -m "feat: game loop with aircraft spawning, movement, and holding patterns"
```

---

### Task 6: Input System -- Selection & Assignment

**Files:**
- Create: `holding-pattern/src/input.js`
- Modify: `holding-pattern/src/game.js`
- Modify: `holding-pattern/src/renderer.js`

**Step 1: Create input.js**

Create `holding-pattern/src/input.js` exporting an `InputHandler` class:

- `constructor(app, game, airport, renderer)`: stores references
- Sets up event listeners on the Pixi canvas:
  - `pointerdown` (left click): calls `handleClick(x, y)`
  - `rightdown` (right click): calls `game.deselectAll()`
- `handleClick(x, y)`:
  - **If no aircraft selected:** check if click is near any active aircraft (within 25px). If so, call `game.selectAircraft(aircraft)` and call `renderer.highlightRunways(airport.runways)` to show available assignments.
  - **If aircraft selected AND click is on a runway** (within runway bounds): call `game.assignRunway(selectedAircraft, runway)`. Deselect.
  - **If aircraft selected AND click is on a departure at gate:** call `game.clearForTakeoff(aircraft)`. Deselect.
  - **If click hits nothing:** deselect all.
- `isClickOnAircraft(x, y, aircraft)`: distance check, returns aircraft or null
- `isClickOnRunway(x, y, runways)`: check if click falls within any runway rectangle, returns runway or null
- `isClickOnGateAircraft(x, y, aircraft)`: check if click is near a departure at gate

**Step 2: Add game methods**

Add to `Game`:
- `assignRunway(aircraft, runway)`: calls `aircraft.assignRunway(runway)`. Marks runway as occupied when aircraft begins landing (in aircraft update logic).
- `clearForTakeoff(aircraft)`: calls `aircraft.clearForTakeoff()`. The aircraft's update method handles moving to runway.

**Step 3: Add renderer methods**

Add to `Renderer`:
- `highlightRunways(runways)`: draw a bright outline around each runway to show they're selectable
- `clearHighlights()`: remove runway highlights

**Step 4: Verify and commit**

Browser: planes spawn. Click a plane -- selection ring appears, runways highlight. Click a runway -- plane turns and approaches. Click a gate departure -- plane taxis to runway and takes off. Right-click deselects. **This is the core interaction loop.**

```bash
git add -A && git commit -m "feat: click-to-select aircraft and click-to-assign runway interaction"
```

---

### Task 7: Landing & Departure Completion

**Files:**
- Modify: `holding-pattern/src/aircraft.js`
- Modify: `holding-pattern/src/game.js`
- Modify: `holding-pattern/src/airport.js`

**Step 1: Refine aircraft state transitions**

Ensure the Aircraft `update(dt)` method properly handles:
- `assigned` -> flies toward runway threshold. When close enough, sets state to `landing`, starts `stateTimer = LANDING_DURATION`, marks runway as occupied.
- `landing` -> moves along runway from threshold to opposite end. Decrements stateTimer. When timer <= 0, set state to `landed`, then `removed`. Free the runway (runway.occupied = false). **Emit a 'landed' event or call a callback** so the Game can track it.
- `cleared` -> moves toward nearest point on nearest runway. When close, sets state to `takeoff_roll`, starts stateTimer, marks runway occupied.
- `takeoff_roll` -> moves along runway. When timer <= 0, set state to `departed`. Free the runway. Continue moving until offscreen, then `removed`.

**Step 2: Wire landing callback in Game**

In `Game.update()`, after updating each aircraft, check for newly-landed aircraft:
- If aircraft just transitioned to `landed`: call `onAircraftLanded(aircraft)` to increment counters.
- If aircraft just transitioned to `departed`: free the gate it came from.

**Step 3: Gate management**

In `Airport`, when a departure is created at a gate, mark the gate occupied. When the departure leaves (state becomes `departed`), mark the gate free so new departures can spawn there.

**Step 4: Verify and commit**

Browser: full cycle works. Planes arrive, you assign them, they land, counter goes up. Departures spawn at gates, you click to clear, they take off. Runways free up after use.

```bash
git add -A && git commit -m "feat: complete landing and departure cycles with runway/gate management"
```

---

### Task 8: Collision Detection & Near-Miss System

**Files:**
- Create: `holding-pattern/src/collision.js`
- Modify: `holding-pattern/src/game.js`

**Step 1: Create collision.js**

Create `holding-pattern/src/collision.js` exporting a `CollisionDetector` class:

- `checkCollisions(aircraftList)`: returns `{ collision: [a, b] | null, nearMisses: [[a, b], ...] }`
  - **Collision check:** iterate all pairs of aircraft where both have `isOnRunway() === true`. If both are on the same runway (same `assignedRunway.id`), return collision pair.
  - **Near-miss check:** iterate all pairs of active aircraft. Calculate distance. If distance < `NEAR_MISS_DISTANCE` and both are in active flight states (`approaching`, `assigned`, `landing`, `takeoff_roll`), add to nearMisses array.
  - Near-miss pairs should be tracked with a cooldown so the same pair doesn't trigger repeatedly (track by pair ID, cooldown 3 seconds).

**Step 2: Integrate in Game.update()**

In `Game.update()`:
- Call `collisionDetector.checkCollisions(aircraft)`
- If collision returned: transition game state to `'crash'`, store the collision pair, trigger crash sequence (Task 11)
- If nearMisses returned: increment `nearMisses` counter for each new pair, trigger near-miss visual/audio effects

**Step 3: Add conflict warning on assignment**

In `Game.assignRunway()`: if the target runway is currently occupied (`runway.occupied`), flash a warning via `renderer.drawRunwayHighlight(runway, COLORS.WARNING)`. Still allow the assignment (player's choice to risk it) but make it visually obvious.

**Step 4: Verify and commit**

Browser: intentionally assign two planes to the same runway at the same time. The game should detect the collision. For now it can just freeze/log -- the crash sequence visuals come in Task 11.

```bash
git add -A && git commit -m "feat: collision detection and near-miss warning system"
```

---

### Task 9: Near-Miss Visual & Audio Effects

**Files:**
- Modify: `holding-pattern/src/renderer.js`
- Modify: `holding-pattern/src/game.js`

**Step 1: Near-miss visual effects**

Add to `Renderer`:
- `drawNearMiss(aircraftA, aircraftB)`:
  - Both aircraft chevrons flash red (toggle color each frame for 0.5s)
  - Draw an amber diamond shape (`COLORS.WARNING`) centered between the two aircraft
  - The diamond pulses in size for 0.5s then fades

**Step 2: Time dilation effect**

In `Game`, when a near-miss is detected:
- Set `timeScale = 0.5` for 500ms (real time)
- Multiply all `dt` values by `timeScale` in `Game.update()`
- After 500ms, restore `timeScale = 1.0`
- This creates the "slow-motion close call" feeling

**Step 3: Verify and commit**

Browser: get two planes close together. Should see the red flash, amber diamond, and brief slow-motion effect.

```bash
git add -A && git commit -m "feat: near-miss visual effects with time dilation"
```

---

### Task 10: HUD (DOM Overlay)

**Files:**
- Create: `holding-pattern/src/hud.js`
- Modify: `holding-pattern/style.css`
- Modify: `holding-pattern/index.html`
- Modify: `holding-pattern/src/game.js`

**Step 1: Add HUD markup to index.html**

Add inside `#hud`:
```html
<div id="hud-top">
  <span id="hud-airport">KGEN</span>
  <span id="hud-clock">00:00:00</span>
  <span id="hud-timer">0:00 / 5:00</span>
  <span id="hud-landed">LANDED: 0 / 15</span>
</div>
<div id="hud-right">
  <div id="hud-arrivals">
    <div class="hud-panel-title">ARRIVALS</div>
    <div id="arrivals-list"></div>
  </div>
  <div id="hud-departures">
    <div class="hud-panel-title">DEPARTURES</div>
    <div id="departures-list"></div>
  </div>
</div>
<div id="hud-bottom-left">
  <div class="hud-label">LIVES SAVED</div>
  <div id="hud-lives">0</div>
</div>
<div id="hud-bottom-right">
  <div class="hud-label">SAFETY GRADE</div>
  <div id="hud-grade">CLEAN</div>
</div>
```

**Step 2: Style the HUD in style.css**

Style all HUD elements with the government terminal aesthetic:
- Dark semi-transparent panel backgrounds (`var(--hud-bg)`)
- Thin border (`var(--hud-border)`)
- JetBrains Mono font throughout
- Top bar: horizontal flex, full width, small text
- Right panel: vertical list, fixed width ~200px, scrollable if needed
- Bottom panels: fixed position bottom corners
- Lives counter: large green numbers (`var(--text-green)`)
- Safety grade: colored by grade (green for CLEAN, yellow for C, orange for B, red for A)
- Arrival/departure entries: callsign, type, passenger count in a row. Holding time in red if > 60s.
- Animations: lives counter has a subtle scale-up on increment. Grade badge has a color transition.

**Step 3: Create hud.js**

Create `holding-pattern/src/hud.js` exporting a `HUD` class:

- `constructor()`: caches DOM element references
- `update(game)`: called each frame, updates:
  - Clock: current time formatted as HH:MM:SS (using real clock)
  - Timer: `elapsed / 1000` formatted as M:SS, out of 5:00
  - Landed counter: `planesLanded / REQUIRED_LANDINGS`
  - Lives saved: `game.livesSaved`
  - Safety grade: based on `game.nearMisses` count (0 = CLEAN, 1-2 = C, 3-4 = B, 5+ = A)
  - Arrivals list: all aircraft in approaching/holding/assigned states, with callsign, type, passengers, holding time
  - Departures list: all aircraft in at_gate state, with callsign, type, passengers
- `flashLives()`: triggers a CSS animation on the lives counter (scale + green glow) on increment
- `degradeGrade(grade)`: updates grade text and color with a brief flash animation

**Step 4: Wire HUD updates into Game**

In `Game.update()`: call `hud.update(this)` each frame.

**Step 5: Verify and commit**

Browser: full HUD visible. Timer counts up. Arrivals/departures lists populate as planes spawn. Lives counter increments on each landing with a flash. Landing counter tracks progress toward 15. Safety grade degrades on near-misses.

```bash
git add -A && git commit -m "feat: DOM-based HUD with terminal aesthetic, live counters, and queue panels"
```

---

### Task 11: Crash Sequence

**Files:**
- Create: `holding-pattern/src/crash.js`
- Modify: `holding-pattern/src/renderer.js`
- Modify: `holding-pattern/src/game.js`
- Modify: `holding-pattern/style.css`

**Step 1: Create crash.js**

Create `holding-pattern/src/crash.js` exporting a `CrashSequence` class:

- `constructor(renderer, hud)`: stores references
- `trigger(aircraftA, aircraftB, game)`: starts the crash sequence as a timed state machine:

  **Phase 1 -- Impact (0-500ms):**
  - Calculate collision point (midpoint between the two aircraft)
  - White flash: create a full-screen white rectangle on the effects layer, alpha 1.0, fade to 0 over 100ms (2-3 frames)
  - Screen shake: offset the entire Pixi stage container by random amounts (+-8px) each frame for 500ms, with decreasing magnitude. Use high-frequency jagged offsets (Math.random, not sine).
  - Fireball: draw expanding circles at collision point in orange-red (`#ff2200`), growing from 5px to 80px radius over 300ms, fading alpha

  **Phase 2 -- Debris (500-2000ms):**
  - Create 8-12 debris particles at the collision point. Each is a small triangle (6-10px) with:
    - Random initial velocity (outward, 100-300 px/s)
    - Gravity pulling down (200 px/s^2)
    - Rotation spinning
    - Color: starts as `#00ff88` (aircraft green), fades to grey
    - Alpha fading to 0 over 1500ms
  - Update particles each frame until all faded

  **Phase 3 -- Counter Drop (1000-3000ms):**
  - Calculate total lives lost (both aircraft passenger counts)
  - Call `hud.dropLives(totalLost)` which:
    - Turns the lives counter red
    - Ticks the number down one-by-one at ~30ms intervals
    - Each tick plays a small click sound (via audio, Task 12)

  **Phase 4 -- Fade to Black (3000-5000ms):**
  - Draw a full-screen black rectangle on the effects layer, alpha increasing from 0 to 1 over 2000ms
  - Stop all audio (silence)

  **Phase 5 -- Level Over (5000ms+):**
  - Show level-over overlay (DOM):
    - Dark screen
    - Large number: "[X] LIVES LOST" held for 3 seconds
    - Then: "LEVEL FAILED" text with "TRY AGAIN" button
  - "TRY AGAIN" resets the game state and starts a new round

**Step 2: Add level-over markup and styles**

Add a `#level-over` div to index.html (hidden by default). Style it: full screen, black background, centered text, large monospace numbers in red, "TRY AGAIN" button styled as terminal button.

**Step 3: Wire crash into Game**

In `Game.update()` when collision detected:
- Set `state = 'crash'`
- Call `crashSequence.trigger(aircraftA, aircraftB, this)`
- During crash state, game loop continues to call crash sequence update but stops spawning/aircraft updates

**Step 4: Verify and commit**

Browser: cause a collision. Should see: white flash -> screen shake -> fireball + debris -> lives counter dropping -> fade to black -> "LEVEL FAILED" screen. The crash should feel BAD even without audio.

```bash
git add -A && git commit -m "feat: crash sequence with flash, shake, debris, counter drop, and level-over screen"
```

---

### Task 12: Audio System

**Files:**
- Create: `holding-pattern/src/audio.js`
- Modify: `holding-pattern/src/game.js`
- Modify: `holding-pattern/src/main.js`
- Modify: `holding-pattern/src/crash.js`

**Step 1: Create audio.js**

Create `holding-pattern/src/audio.js` exporting an `AudioManager` class:

- `constructor()`: creates Web Audio API context (lazy -- initialized on first `init()` call)
- `init()`: called on first user interaction. Creates:
  - AudioContext
  - Master gain node (connected to destination)
  - Ambient gain node (low volume, ~0.15)
  - SFX gain node (medium volume, ~0.5)
  - Music gain node (low volume, ~0.2)

- **Programmatic sound generators** (no external files needed for Phase 1):
  - `playClick()`: short noise burst (50ms), filtered, pitch-varied. Using OscillatorNode with quick frequency sweep.
  - `playAssign()`: two-tone ascending beep (100ms + 100ms). Two oscillators at 440Hz then 660Hz.
  - `playTakeoff()`: similar two-tone, different pitch (330Hz, 550Hz)
  - `playLanding()`: brief chime -- oscillator at 880Hz, 80ms, with fast decay
  - `playHoldingPing()`: gentle sine wave ping, 200ms, low volume
  - `playConflictAlarm()`: harsh square wave, 800Hz, 200ms, repeated twice
  - `playCrashBoom()`: low-frequency noise (40-80Hz) via oscillator + gain envelope (fast attack, 1s decay). Layer a second oscillator for the "metal tearing" high-frequency component (2000-4000Hz, 200ms).
  - `playCounterTick()`: very short click (10ms noise burst)
  - `playSilence()`: ramp master gain to 0 over 200ms. After 2s, ramp back up.

- **Ambient loops** (generated procedurally):
  - `startAmbientHum()`: low-frequency oscillator (60Hz) with very low gain, slight modulation. Loops continuously.
  - `startHeartbeat()`: oscillator-based pulsing. Two short low-frequency bumps per beat. `setHeartbeatTempo(bpm)` adjusts based on active aircraft count.

- **Radio chatter** (placeholder): generate occasional short bursts of filtered noise (bandpass 300-3000Hz) at random intervals (every 5-15s) to simulate radio transmissions. Each burst is 0.5-2s. This gives the atmospheric feel without real voice recordings.

- `stopAll()`: stop all oscillators and scheduled sounds
- `setMasterVolume(v)`: adjust master gain

**Step 2: Wire audio into the game**

In `main.js`: call `audioManager.init()` when "BEGIN SHIFT" is clicked (first user interaction = safe to create AudioContext).

In `Game`:
- On start: `audio.startAmbientHum()`, `audio.startHeartbeat()`
- Each frame: `audio.setHeartbeatTempo(60 + aircraft.length * 5)` -- heartbeat accelerates with traffic
- On aircraft select: `audio.playClick()`
- On runway assign: `audio.playAssign()`
- On takeoff clear: `audio.playTakeoff()`
- On landing: `audio.playLanding()`
- On near-miss: `audio.playConflictAlarm()`

In `CrashSequence`:
- On impact: `audio.playCrashBoom()`
- On counter tick: `audio.playCounterTick()`
- On fade-to-black: `audio.playSilence()`

**Step 3: Verify and commit**

Browser: ambient hum on start, clicks and tones on interaction, heartbeat speeds up as planes fill the screen, crash boom on collision, eerie silence during the aftermath. Radio chatter bursts add atmosphere.

```bash
git add -A && git commit -m "feat: Web Audio API sound system with procedural tones, ambient hum, heartbeat, and crash audio"
```

---

### Task 13: Win Condition & Game Over States

**Files:**
- Modify: `holding-pattern/src/game.js`
- Modify: `holding-pattern/style.css`
- Modify: `holding-pattern/index.html`

**Step 1: Add win screen markup**

Add a `#win-screen` div to index.html (hidden by default):
```html
<div id="win-screen" class="overlay hidden">
  <div class="overlay-content">
    <div id="win-grade"></div>
    <div id="win-lives"></div>
    <div id="win-stats"></div>
    <button id="btn-replay">REPLAY SHIFT</button>
  </div>
</div>
```

Style it: dark background, centered content, safety grade displayed large with appropriate color, lives saved total, stats (planes landed, near-misses, time).

**Step 2: Add time-up lose screen**

Add a `#timeout-screen` for when time runs out but the player didn't land enough planes:
```html
<div id="timeout-screen" class="overlay hidden">
  <div class="overlay-content">
    <div class="timeout-message">SHIFT COMPLETE</div>
    <div id="timeout-stats"></div>
    <div class="timeout-result">INSUFFICIENT LANDINGS</div>
    <button id="btn-retry-timeout">TRY AGAIN</button>
  </div>
</div>
```

**Step 3: Implement win/lose logic in Game**

In `Game.update()`:
- When `elapsed >= LEVEL_DURATION`:
  - If `planesLanded >= REQUIRED_LANDINGS`: transition to `'win'` state, show win screen with final grade + lives saved + stats
  - Else: transition to `'lose'` state, show timeout screen with stats
- Both screens have replay buttons that call `game.reset()` and `game.start()`

**Step 4: Game.reset()**

Add `reset()` method that:
- Clears all aircraft
- Resets all counters (elapsed, livesSaved, planesLanded, nearMisses)
- Resets airport (all runways/gates unoccupied)
- Clears renderer
- Hides all overlays
- Stops audio, re-initializes ambient

**Step 5: Verify and commit**

Browser: play through a full 5-minute round. If you land 15+ planes cleanly, see the win screen with your grade and lives saved. If you don't land enough, see the insufficient landings screen. Both have replay buttons that work.

```bash
git add -A && git commit -m "feat: win/lose conditions with end-of-level screens and replay"
```

---

### Task 14: Visual Polish & Juice

**Files:**
- Modify: `holding-pattern/src/renderer.js`
- Modify: `holding-pattern/src/constants.js`
- Modify: `holding-pattern/style.css`

**Step 1: Add visual juice to aircraft**

- **Smooth rotation**: aircraft chevrons interpolate heading rotation (lerp) rather than snapping, so turns look smooth
- **Trail effect**: approaching aircraft leave a faint trail (3-4 previous positions drawn at decreasing alpha)
- **Landing gear animation**: small visual change (chevron slightly widens) when aircraft transitions to landing state
- **Departure acceleration**: departures on takeoff roll start slow and accelerate (ease-in)

**Step 2: Runway visual improvements**

- **Threshold markings**: short perpendicular white lines at each runway end (like real runway piano keys)
- **Runway numbers**: "27L", "9R", "27R", "9L" at the appropriate ends
- **Active runway glow**: when a runway is in use (occupied), it gets a subtle green/amber outline glow

**Step 3: Holding pattern improvements**

- **Stacking**: multiple aircraft in holding orbit at different radii (each subsequent aircraft orbits 15px further out) so they don't overlap
- **Holding time urgency**: aircraft in holding > 60s pulse faster and their data tag text turns amber, then red at > 120s

**Step 4: CSS transitions on HUD**

- Lives counter: scale-up bounce on increment, red flash on decrement
- Grade badge: smooth color transition on degradation, brief shake
- Timer: text turns amber in last 60 seconds, red in last 30

**Step 5: Verify and commit**

Browser: everything feels more alive and polished. Smooth turns, glowing runways, stacking holding patterns, responsive HUD animations. The game should now pass the "show someone for 2 minutes" test.

```bash
git add -A && git commit -m "feat: visual polish - smooth turns, trails, runway details, HUD animations"
```

---

### Task 15: Start Screen & Game Flow Polish

**Files:**
- Modify: `holding-pattern/index.html`
- Modify: `holding-pattern/style.css`
- Modify: `holding-pattern/src/main.js`
- Modify: `holding-pattern/src/game.js`

**Step 1: Polish start screen**

The start screen should feel like a government system booting up:
- "HOLDING PATTERN" title in large JetBrains Mono, all caps, wide letter-spacing
- Subtitle: "AIR TRAFFIC CONTROL SIMULATOR" in smaller text
- A fake boot sequence that types out lines:
  - `> INITIALIZING RADAR SYSTEMS...`
  - `> LOADING AIRSPACE DATA...`
  - `> CONNECTING TO TOWER FREQUENCY...`
  - `> SYSTEMS NOMINAL`
- "BEGIN SHIFT" button appears after the sequence (1-2 seconds total)
- All green-on-dark-navy (`#00ff88` on `#0a0e1a`)

**Step 2: Transition from start to gameplay**

When "BEGIN SHIFT" is clicked:
- Start screen fades out over 300ms
- Brief "static burst" effect on canvas (random noise pixels for 2 frames)
- Then the airport appears and gameplay begins
- Audio ambient starts

**Step 3: Smooth game-over transitions**

When showing the level-over / win / timeout screens:
- Fade in from gameplay (don't just snap)
- All overlay text uses typewriter animation (characters appear one by one)

**Step 4: Verify and commit**

Browser: complete flow from start screen -> boot sequence -> gameplay -> end screen -> replay. Everything feels cohesive and atmospheric.

```bash
git add -A && git commit -m "feat: polished start screen with boot sequence and smooth transitions"
```

---

### Task 16: Tuning & Playtesting Pass

**Files:**
- Modify: `holding-pattern/src/constants.js`
- Modify: any file that needs balance adjustments

**Step 1: Playtest and tune spawn rates**

Play through the full 5 minutes at least 3 times. Adjust:
- `SPAWN_INTERVAL_START` / `SPAWN_INTERVAL_MIN` / `SPAWN_RAMP_DURATION` so difficulty ramps feel natural (challenging but not impossible early, genuinely stressful by minute 3-4)
- `DEPARTURE_START_TIME` so departures add pressure but don't overwhelm before the player understands arrivals

**Step 2: Tune collision/near-miss thresholds**

Adjust:
- `NEAR_MISS_DISTANCE` so near-misses feel genuinely scary but don't trigger on routine operations
- Runway occupation timing so landing/takeoff feel realistic but don't block runways too long

**Step 3: Tune audio levels**

Adjust:
- Ambient hum volume (present but not distracting)
- Heartbeat tempo range (subtle at low traffic, noticeable at high)
- Crash boom impact (should be startling)
- Radio chatter frequency and duration

**Step 4: Adjust win condition**

Verify that 15 landings in 5 minutes is achievable but requires active play. Not too easy (boring) or too hard (frustrating for first attempt). Adjust `REQUIRED_LANDINGS` if needed.

**Step 5: Final commit**

```bash
git add -A && git commit -m "feat: gameplay tuning - spawn rates, difficulty curve, audio levels, win condition"
```

---

### Task 17: Final Verification

**Step 1: Full playthrough**

Complete the game at least once with a win. Complete at least once with a crash. Verify:
- Start screen boot sequence plays correctly
- Aircraft spawn, approach, hold, land, depart as expected
- Click-to-select and click-to-assign feel responsive
- Collision detection triggers on same-runway conflicts
- Crash sequence plays in full (flash, shake, debris, counter drop, fade, level-over)
- Near-miss effects work (flash, diamond, time dilation)
- HUD updates live (timer, counters, queues, grade)
- Win screen shows with correct stats
- Timeout screen shows if not enough landings
- Replay works from any end screen
- Audio plays throughout (ambient, clicks, crash, heartbeat, silence)
- No console errors

**Step 2: Browser compatibility check**

Test in Chrome and Firefox. Both should work (Pixi handles WebGL/Canvas fallback).

**Step 3: Final commit**

```bash
git add -A && git commit -m "feat: Phase 1 complete - playable core with radar aesthetic, audio, and crash sequences"
```
