# HOLDING PATTERN — Development Phasing Plan

*What to build, in what order, and why.*

---

## PHASE 1: THE PLAYABLE CORE
**Goal:** A single level that proves the game is fun and the concept works.
**Timeframe:** Build first. Everything else depends on this feeling right.

### What's In
- **Single airport map** — a simplified 2-runway layout (loosely based on a generic mid-size airport). Top-down vector radar view on dark background.
- **Aircraft spawning & movement** — planes appear at screen edges, fly along approach paths at set speeds. Departures queue at gates.
- **Click-to-assign runways** — click an arriving plane, click a runway to assign it. The plane adjusts heading and lands. Basic but functional interaction model.
- **Takeoff clearance** — click a departing plane to clear it for takeoff. Plane uses the runway and exits the screen.
- **Runway conflict detection** — if two planes are assigned to the same runway at the same time, they collide. The game knows when things overlap.
- **Basic crash sequence** — explosion animation, screen shake, screen flash, debris. Doesn't need to be the full blood-on-radar vision yet, but needs to feel BAD. A placeholder crash that still has impact.
- **Basic HUD** — airport code, plane queue, lives-saved counter, a simple timer.
- **Win/lose condition** — survive X minutes or land X planes without a collision. Fail = crash = level over.
- **Core visual style established** — dark background, green blips, clean vector planes, monospaced HUD fonts. The aesthetic identity should be locked in from day one.
- **Basic audio** — ambient control room hum, click sounds for interactions, radio chatter loop (can be placeholder), crash boom + alarm.

### What's NOT In Yet
No staffing mechanics, no ground vehicles, no frequency switching, no memos, no weather, no real incident levels. Just: planes come in, you land them, don't let them hit each other.

### Why This First
If clicking planes onto runways and managing a growing queue doesn't feel satisfying and tense on its own, no amount of systems layered on top will save it. This phase answers the question: **is the core loop fun?**

---

## PHASE 2: GROUND GAME
**Goal:** Add the ground layer — the thing that makes this game unique, not just another flight sequencer.
**Depends on:** Phase 1 feeling good.

### What's In
- **Ground vehicles** — fire trucks, de-icing trucks, maintenance carts appear and request runway crossings. Rendered as amber vector icons.
- **Crossing clearance mechanic** — vehicles request permission to cross. You click to approve/deny. Approve at the wrong time = vehicle on an active runway = collision.
- **Taxiway system** — after landing, planes taxi to gates via taxiways. Taxiway congestion becomes a factor. Planes waiting to taxi block runway exits.
- **Ground-air interaction** — the core tension. You're now managing TWO layers simultaneously: air traffic and ground movement. This is where the Overcooked-style plate-spinning kicks in.
- **Vehicle-plane crash sequence** — the LaGuardia scenario. Plane hits a truck on the runway. Full crash animation (still building toward final vision).
- **Arrival/departure balance** — levels now have both waves of arrivals AND a departure queue. You need runways for both. Scheduling conflicts emerge naturally.

### Why This Second
Ground traffic is what separates this from existing ATC games. It's also where the LaGuardia and O'Hare incidents live. Adding it early means we can start testing the two-layer juggle that defines the whole experience.

---

## PHASE 3: THE FREQUENCY SWITCH
**Goal:** Add the mechanic that makes the game genuinely stressful — and genuinely authentic.
**Depends on:** Phase 2 ground mechanics working.

### What's In
- **Radio frequency tabs** — UI panel with 2-3 frequency tabs (Tower, Ground, and optionally Approach). Only aircraft/vehicles on your active frequency are fully visible with data tags. Others fade to ghost icons.
- **Frequency switching** — click a tab to switch. Brief static burst audio. Radar blinks. Full visibility swaps. The moment of switching is a moment of vulnerability.
- **Notification dots** — inactive frequencies show red dots when something needs attention (incoming plane, vehicle requesting crossing, conflict alert). You know something's happening but can't see the details until you switch.
- **Missed events** — if you don't switch to a frequency in time, things happen without your input. A vehicle might proceed onto a runway without clearance. An arriving plane might enter a hold on its own and start burning fuel.

### Why This Third
This is the signature mechanic — the thing that makes the game feel like real ATC work. It's also the mechanic that creates the DC Potomac scenario (helicopter on one frequency, commercial traffic on another). But it's complex to implement and balance, so it needs the simpler systems working first.

---

## PHASE 4: STRESS & SATIRE SYSTEMS
**Goal:** Layer in the systems that make it a satire, not just a sim.
**Depends on:** Phases 1-3 creating a solid, stressful base game.

### What's In
- **Staffing cut memos** — mid-level events that consolidate positions. "Ground Control has been reassigned to you." Mechanically: frequency tabs merge, you now manage more on one screen but with higher density.
- **Equipment failures** — radar sectors go dark, ASDE-X goes offline (no more auto-conflict warnings), ground vehicle transponders fail (vehicles go invisible). Each introduced one at a time across levels.
- **The memo system** — between-level government memos that frame each new level's conditions. Full bureaucratic styling (monospaced, faded, "DEPARTMENT OF TRANSPORTATION" header).
- **News ticker** — scrolling text at bottom of HUD during gameplay. Satirical headlines, real statistics, airline profit reports.
- **Fatigue system (basic)** — focus meter that depletes over level duration. When low: slight UI blur, minor input delay. "Take a break" option that pauses your inputs but not the traffic.

### Why This Fourth
These systems are what make the game a statement, not just a toy. But they're modifier systems — they modify a base experience that needs to exist and feel good first. Staffing cuts only matter if the player already understands what a fully-staffed experience feels like. Equipment failures only hurt if you've come to rely on the equipment.

---

## PHASE 5: THE CRASH EXPERIENCE (FULL VISION)
**Goal:** Bring crash sequences to their final, maximum-shock-value form.
**Depends on:** Phase 4 systems creating enough context for crashes to mean something.

### What's In
- **Blood on the radar screen** — procedural blood splatter ON the player's UI after a crash. Drips down over instruments. Persists during the aftermath.
- **Radio screams** — distorted, clipped audio of open cockpit mics during impact. 1-2 seconds, then static, then silence.
- **Passenger count dropdown** — the lives-saved counter ticks DOWN, one by one, by the passenger count of the crashed aircraft.
- **Debris field** — crashed runway is blocked. Emergency vehicles converge (potentially creating new conflicts). The aftermath is gameplay, not just animation.
- **The Blame Screen** — mock news broadcast blaming the controller → screen crack → reveal of real conditions (staffing, equipment, shift hours). The full empathy engine.
- **Audio overhaul** — deep bass impact, metal tearing, radio chaos, then silence. The full audio sequence from the style guide.
- **Near-miss effects** — TCAS alarm, time dilation, proximity diamond, close-call counter.

### Why This Fifth
The crash experience is the emotional climax of the game, and it needs full context to land. A crash in Phase 1 is "I lost." A crash in Phase 5, after the player has experienced staffing cuts, equipment failures, and fatigue while trying to manage three frequencies — that crash is "the system killed those people and I couldn't stop it." The horror needs the buildup.

---

## PHASE 6: REAL INCIDENT CAMPAIGN
**Goal:** Build out the full level progression based on real incidents.
**Depends on:** All core systems (Phases 1-5) working and polished.

### What's In
- **11 campaign levels + epilogue** — each based on a real incident, as designed in the Game Design doc:
  1. Welcome to the Tower (tutorial)
  2. JFK Crossing (Jan 2023)
  3. Austin Fog (Feb 2023) — adds weather/fog mechanic
  4. San Diego Squeeze (Aug 2023)
  5. Budget Day (first staffing cut)
  6. O'Hare Rodeo (2024) — ground vehicle chaos
  7. Syracuse Scramble (July 2024)
  8. Shutdown (Oct 2025) — government shutdown event
  9. Newark Crossroads (March 2026) — intersecting runways
  10. Potomac (Jan 2025) — the hardest level, nearly unwinnable
  11. LaGuardia Midnight (March 2026) — the capstone
  12. Epilogue: Fully Staffed — replay a hard level with everything working

- **Airport-specific layouts** — each level has a map that approximates the real airport's runway configuration (simplified for gameplay, but recognizable).
- **Incident-specific mechanics** — Austin introduces fog. O'Hare introduces unauthorized vehicles. Potomac introduces the helicopter route with dual-frequency blindness. Each level teaches something new.
- **Facts unlocks** — after completing each incident level, unlock a factual page about the real event. NTSB data, controller perspective, what went wrong systemically.
- **Difficulty curve** — carefully tuned so each level is harder than the last, with the systems introduced in Phases 2-4 layering in progressively.

### Why This Sixth
The campaign is the full expression of everything built in Phases 1-5. Each level is essentially a specific configuration of the systems already built — this phase is level design and content creation, not new engineering. The systems need to be stable before we start crafting 12 bespoke experiences on top of them.

---

## PHASE 7: THE HUMAN LAYER
**Goal:** Add the narrative and emotional elements that elevate this from a good game to an important one.
**Depends on:** Campaign levels playable (Phase 6).

### What's In
- **Controller's Locker** — between-level hub with personal items. Family photos, union flyers, pay stubs, sticky notes. Interactive — click to inspect. Warm color palette contrasting the cold radar.
- **The Board (post-level review)** — replay of your worst moment with a split-screen overlay: what happened vs. what would have happened with full staffing/equipment. Two timelines side by side.
- **End credits sequence** — rolling real-world statistics (staffing shortages, incident counts, mental health data). Call to action: "The people keeping you safe in the sky need your help on the ground." Links to NATCA, NTSB reports, representative contact info.
- **Story mode** — reduced difficulty option for players who want the narrative without the mechanical intensity. Wider timing windows, fewer simultaneous demands, same story beats.
- **DOGE Inspector character** — the popup "efficiency evaluator" who removes tools mid-level. Full satirical treatment.

### Why This Seventh
These elements are what make the game a vehicle for empathy and awareness rather than just entertainment. But they're presentation and narrative — they wrap around a game that already works. Building them before the core game is polished would be premature. The locker means nothing if the player hasn't just survived a harrowing level. The Board means nothing if the level wasn't carefully designed.

---

## PHASE 8: MULTIPLAYER
**Goal:** Add co-op play — the Overcooked social experience.
**Depends on:** Single-player campaign complete and polished (Phases 1-7).

### What's In
- **Local co-op (2 players)** — Player 1: Tower/Air. Player 2: Ground. Split responsibilities on the same screen.
- **Staffing cut in co-op** — mid-level memo eliminates Player 2's position. They can only watch while Player 1 scrambles. (This is the single most powerful multiplayer moment in the design.)
- **Frequency split** — each player sees only their frequency's traffic. Must communicate verbally to coordinate. Mimics real ATC teamwork.
- **Shared failure** — both players see the crash. Both players see the blame screen. Shared guilt, shared understanding.
- **Online co-op (stretch)** — if local co-op works well, extend to online. Higher technical complexity but much wider reach.

### Why This Last
Multiplayer is the highest-effort, highest-risk feature. It requires networking infrastructure (even for local co-op, input handling changes significantly), balancing for two players instead of one, and testing every level in both single and multiplayer configurations. It's also the feature that benefits most from a polished single-player experience — co-op players should already understand the mechanics before adding the social layer.

---

## PHASE SUMMARY

| Phase | Name | Core Deliverable | New Mechanics |
|-------|------|-----------------|---------------|
| 1 | **Playable Core** | One level, planes land, planes crash | Runway assignment, takeoff clearance, collision |
| 2 | **Ground Game** | Ground vehicles + air/ground juggle | Crossing clearance, taxiways, two-layer management |
| 3 | **Frequency Switch** | Radio frequency tabs, partial blindness | Frequency switching, notification dots, missed events |
| 4 | **Stress & Satire** | Systems that make it political | Staffing cuts, equipment failure, memos, ticker, fatigue |
| 5 | **Crash Vision** | Full crash experience as designed | Blood on radar, screams, blame screen, near-miss FX |
| 6 | **Campaign** | 12 levels based on real incidents | Airport layouts, incident mechanics, facts unlocks |
| 7 | **Human Layer** | Narrative and emotional wrapper | Locker, Board, credits, story mode, DOGE inspector |
| 8 | **Multiplayer** | Co-op play | Local 2P, frequency split, staffing-cut-as-mechanic |

---

## TECHNOLOGY NOTES

Since this is a web game, the recommended stack for Phase 1:

- **HTML5 Canvas** (via a lightweight library like Pixi.js or raw Canvas 2D) for the radar view and all game rendering. Vector-style graphics are natural for Canvas.
- **Vanilla JS or lightweight framework** — avoid heavy frameworks for game logic. Keep it close to the metal for performance.
- **Web Audio API** — for spatial audio, dynamic mixing, and the radio-static effects.
- **No backend needed until Phase 8** — everything runs client-side until multiplayer.
- **SVG for UI elements** (memos, HUD panels, menus) — crisp at any resolution, easy to style.

This stack keeps Phase 1 lean and shippable fast. Each subsequent phase layers onto the same foundation without requiring architectural rewrites.

---

## WHAT "DONE" LOOKS LIKE FOR EACH PHASE

- **Phase 1 done:** You can show someone the game for 2 minutes and they say "this is stressful and I want to keep playing."
- **Phase 2 done:** Players start saying "oh no" out loud when a truck appears while a plane is landing.
- **Phase 3 done:** Players forget to check a frequency and something goes wrong. They blame themselves. Then they realize: "wait, this is what controllers deal with every day."
- **Phase 4 done:** Players read the staffing-cut memo and audibly groan. The news ticker makes them angry at the system, not the game.
- **Phase 5 done:** Players feel genuine shock at a crash. The blame screen makes them pause. Some people put the game down for a minute.
- **Phase 6 done:** Players finish the Potomac level and google "DC plane crash 2025." The epilogue level makes them feel relief and then fury that it doesn't have to be this way.
- **Phase 7 done:** Players share the game not because it's fun (it is) but because it changed how they think about air travel.
- **Phase 8 done:** Two friends play together, one gets "laid off" mid-level, and they both understand something about systemic failure that no article could teach them.
