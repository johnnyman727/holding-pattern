# HOLDING PATTERN — Visual Style Guide

---

## 1. OVERALL AESTHETIC: "Clinical Precision Meets Catastrophe"

The core visual tension: a clean, modern, almost sterile radar interface — and then sudden, horrifying violence when things go wrong. The calm professionalism of the UI makes every crash land like a gut punch. Think of it like a Bloomberg terminal that suddenly explodes into a war zone.

**Art direction:** Clean vector, dark backgrounds, geometric shapes, monospaced typography. The look of a modern government system that's trying very hard to appear under control. Planes are crisp icons. Runways are sharp lines. Everything is readable, precise, and orderly — until it isn't.

---

## 2. COLOR PALETTE

### Normal Operations
- **Background:** Deep navy/near-black (`#0a0e1a`) — the void of a radar screen at night
- **Runway lines:** Cool grey (`#3a4a5c`) with white center markings (`#c8d0dc`)
- **Taxiways:** Slightly lighter grey (`#2a3444`)
- **Active aircraft (your frequency):** Bright green blips (`#00ff88`) with white data tags
- **Passive aircraft (other frequencies):** Dim grey-green ghosts (`#3a5a4a`) — visible but faded, a reminder of what you can't fully track
- **Ground vehicles:** Amber/yellow (`#ffaa00`)
- **Holding pattern aircraft:** Pulsing cyan (`#00ccff`) — the queue building up
- **Approach paths:** Thin dotted green lines when assigned
- **Conflict warnings:** Bright amber flashing (`#ff8800`)

### Escalation Colors (as stress builds)
- **Equipment failure zones:** Dead sectors shown as dark red fog (`#1a0808`) creeping over the radar
- **Weather:** Layered translucent weather cells in classic radar green-yellow-red gradient
- **Fatigue effects:** Entire screen desaturates gradually, edges blur, slight chromatic aberration
- **Government shutdown:** UI elements flicker, some panels show "UNFUNDED" watermark in faded red

### Crash Colors
- **Impact flash:** Searing white (`#ffffff`) for 2 frames, then hot orange-red (`#ff2200`)
- **Blood/debris:** Deep arterial red (`#8b0000`) to bright crimson (`#dc143c`)
- **Fire:** Animated orange-yellow-white gradient
- **Smoke:** Dark grey-black particles rising

---

## 3. CRASH & FAILURE SEQUENCES

This is the centerpiece. Every crash should make the player physically recoil.

### Phase 1: The Moment of Impact (0–0.5 seconds)
- **Screen flash:** Full white for 2 frames (like a camera flash or explosion whiteout)
- **Screen shake:** Violent, high-frequency shake — not gentle rumble, actual jarring displacement
- **Impact sprite:** Vector fireball expands from collision point. Clean geometric shapes (triangles, circles) fragmenting outward — maintaining the vector style but conveying total destruction
- **Aircraft icons shatter:** The clean vector plane icons crack and fragment into pieces that scatter across the radar screen. Debris sprites (wing fragments, fuselage sections) tumble outward with physics

### Phase 2: The Carnage (0.5–3 seconds)
- **Blood splatter on the radar screen.** Not on the ground in the game world — on YOUR screen. The radar display itself gets spattered with red, as if the violence has broken through the interface. Streaks of crimson drip down over your instruments. This breaks the fourth wall: the blood is on the controller's console.
- **Screams.** Distorted, clipped radio screams that cut through the audio mix — the sound of open cockpit mics during impact. Then the radio goes to static. Then silence.
- **Fire animation:** At the crash site on the radar, an animated fire icon burns. Thick black vector smoke columns rise. The fire persists for the rest of the failure sequence — it doesn't politely disappear.
- **Passenger count drops.** The "Lives Saved" counter in the corner doesn't just stop — it actively ticks DOWN as the number appears on screen. Each tick is a life. The counter drops by the passenger count of the crashed aircraft, one by one, rapidly.
- **Debris field:** Scattered vector fragments spread across the runway/airspace where the crash occurred. The runway is now blocked — other planes on approach start stacking up with no place to land. The chaos compounds.

### Phase 3: The Aftermath (3–8 seconds)
- **Other traffic keeps coming.** Planes on approach don't stop. New blips appear at screen edges. The holding pattern grows. The system doesn't pause for death — and neither does the game. (On fatal crash levels that end the level, traffic freezes and we move to the Blame Screen.)
- **Emergency vehicles converge.** Fire trucks and ambulance icons rush toward the crash site — crossing other active runways, potentially creating new conflicts. The emergency response itself becomes a hazard (exactly like LaGuardia).
- **Radio chatter overlay:** Fragmented, overlapping audio transmissions — other pilots asking what happened, approach control trying to reroute, alarms blaring. Cacophony.

### Phase 4: The Blame Screen (level-ending crashes only)
- **Hard cut to black.** All audio stops for 2 full seconds of silence.
- **Mock news broadcast fades in.** Clean, corporate news graphics. "BREAKING: Controller Error Suspected in [Airport] Crash." Anchor voice reads a sanitized, blame-the-controller headline.
- **Then the screen cracks.** Literally — a crack animation splits the news broadcast apart, revealing the truth underneath:
  - Staffing level: "1 controller / 3 positions"
  - Equipment status: "Ground radar: OFFLINE. ASDE-X: OFFLINE."
  - Shift duration: "Hour 9 of 10-hour shift"
  - Last break: "2 hours ago"
  - Aircraft managed in last 10 min: "21"
  - Sleep before shift: "2.3 hours"
- **Final card:** The actual passenger/crew count who died. Held in silence for 5 seconds. No music. No animation. Just the number.

---

## 4. NEAR-MISS EFFECTS (Non-Fatal Close Calls)

Not every failure is a crash. Near-misses should be their own kind of terrifying:

- **Proximity alarm:** When two aircraft get dangerously close, their icons pulse angry red and a sharp, piercing alarm tone cuts through all other audio
- **TCAS diamond:** A red diamond "conflict zone" appears between the two aircraft — the vector equivalent of seeing two cars about to collide
- **Time dilation effect:** For 1-2 seconds, everything slows down slightly — the player sees the near-miss happening in slow motion, watches the separation shrink, and either saves it or doesn't
- **Close-call counter:** A running tally of near-misses per level appears in the HUD. Each one adds to your incident classification grade. Near-misses aren't "wins" — they're warnings.
- **Audio:** A sharp intake of breath (subtle, on the controller's mic), then the TCAS resolution advisory tone

---

## 5. HUD & UI DESIGN

### Main Gameplay HUD
All UI elements are styled as if they're part of an actual ATC console — monospaced fonts, government-system aesthetic, clean borders.

- **Top bar:** Airport code (e.g., "KJFK"), current time (ticking in real-time), weather status icon, shift timer counting up
- **Left panel:** Radio frequency tabs. Active frequency highlighted in green, others in dim grey. Unread alerts on inactive frequencies show a red notification dot — you KNOW something's happening but can't see it until you switch
- **Right panel:** Departures queue (planes waiting for takeoff clearance) and arrivals queue (planes in holding or on approach). Each shows aircraft type, airline, passenger count, and time-in-hold (turns red when excessive)
- **Bottom bar:** News ticker crawl. Lives Saved counter (left). Safety grade indicator (right) — starts at "CLEAN" in green, degrades through C → B → A in yellow → orange → red as incidents occur
- **Center:** The radar field. Clean, dark, expansive. This is where all the action lives.

### Frequency Panel Detail
When you switch frequencies, the transition should feel physical:
- A brief static burst audio effect
- The radar display blinks for one frame
- Aircraft on the new frequency brighten to full green; aircraft on the old frequency fade to ghost grey
- For a split second, you see BOTH — then the old frequency fades. That split second is the controller's moment of vulnerability.

### Equipment Failure UI
When systems degrade:
- **Radar failure:** Affected sectors develop scan lines, static, and intermittent blackouts. The sector dims, flickers, and periodically goes fully dark. During blackouts, any aircraft in that sector disappear from view entirely.
- **ASDE-X offline:** The automated conflict warning indicators in the HUD go dark. A small "SYS OFFLINE" label appears in red. You're on your own.
- **Transponder loss:** Ground vehicles lose their amber icons and data tags. They become invisible on the radar — you have to track them from memory or visual (if not in fog).

### Fatigue Effects on UI
As the focus meter depletes:
- Subtle chromatic aberration at screen edges (red/blue color splitting)
- Very slight blur that increases gradually
- Micro-delays on click registration (50-100ms added)
- Occasional involuntary screen drift (the view nudges slightly, as if your eyes are unfocusing)
- Mouse cursor develops a very slight tremor

---

## 6. MEMO & NARRATIVE UI

### Between-Level Memos
Styled as actual government inter-office memos:
- **Header:** "DEPARTMENT OF TRANSPORTATION — FEDERAL AVIATION ADMINISTRATION"
- **Font:** Monospaced, slightly faded — like a document printed on a government laser printer running low on toner
- **Format:** "TO: [Your Facility] / FROM: Regional Operations / RE: Staffing Adjustment"
- **Tone:** Bureaucratic, detached, darkly absurd
- **Animation:** Slides in from the bottom like a paper being slid under your door. Player clicks to dismiss.

### News Ticker
- **Style:** White text on dark semi-transparent bar at screen bottom
- **Font:** Clean sans-serif, all caps
- **Speed:** Slow enough to read while playing, fast enough to miss things when you're overwhelmed (intentional — mirrors real info overload)
- **Content rotates between:** satirical headlines, real statistics, airline profit reports, political quotes

### Controller's Locker (Between-Level Hub)
- **Style:** Warm, human contrast to the cold radar UI. Slightly textured vector art — a locker door, shelf with personal items.
- **Interactive elements:** Click items to see details (family photo shows names, union flyer shows meeting date, pay stub shows salary with "STEP INCREASE: DENIED" stamped on it)
- **Color palette shifts warm:** Muted browns, warm greys, a single photo with color. This is the only place in the game that feels human rather than institutional.

---

## 7. TYPOGRAPHY

- **Radar/HUD:** `IBM Plex Mono` or `JetBrains Mono` — monospaced, technical, government-system feel
- **Memos:** `Courier New` — typewriter/government document aesthetic
- **News ticker:** `Inter` or `Roboto` — clean, modern, broadcast news feel
- **Crash statistics:** `IBM Plex Sans` — cold, factual, report-like
- **Level titles:** `IBM Plex Sans Bold` — all caps, wide letter-spacing, military briefing feel

---

## 8. AUDIO DESIGN

Audio is half the horror. The visual style is clean — the audio is where the raw human terror lives.

### Normal Operations
- **Ambient:** Low hum of electronics, distant air conditioning, the quiet drone of a control room at 2 AM
- **Radio chatter:** Constant low-level pilot/controller communications in the background. Professional, calm, clipped. This establishes the baseline of controlled calm.
- **Click/interaction sounds:** Subtle, satisfying clicks and soft tones when assigning runways, switching frequencies. The sound of competence.
- **Music:** Minimal. A low, pulsing electronic heartbeat that increases tempo as traffic volume rises. Never melodic — more like a heart rate monitor that's slowly accelerating.

### Escalation Audio
- **Staffing cut memo:** A grim, low tone. Like a door closing.
- **Equipment failure:** Static bursts, followed by the absence of a sound you didn't realize was there (the ASDE-X hum drops out — the silence is the warning)
- **Weather:** Distant thunder rolls, rain on the tower windows (subtle, atmospheric)
- **High traffic:** Radio chatter gets denser, overlapping, harder to parse. Pilots start sounding impatient. Voices step on each other.
- **Fatigue:** Audio gets slightly muffled, as if heard through cotton. Your own "breathing" becomes audible — slow, heavy.

### Crash Audio (Maximum Impact)
- **Impact:** A deep, concussive BOOM that uses low-frequency bass to hit the player physically (if they have good speakers/headphones, they should feel it in their chest)
- **Metal tearing:** The shriek of aluminum and steel — sharp, high-frequency, horrible
- **Screams:** Brief, distorted, transmitted through open radio mics. Not prolonged — 1-2 seconds of raw human sound, then cut to static. The brevity makes it worse. The imagination fills in the rest.
- **Radio static:** After the screams, a wall of white noise. Then individual voices breaking through — other pilots, panicked, asking "What was that?" and "Tower, say again?"
- **Silence:** After 3-4 seconds of chaos, everything drops to near-silence. Just the low hum of the equipment. The system keeps running. The radar keeps scanning. The blips keep moving. You're still at your station.
- **Blame Screen audio:** News broadcast jingle (deliberately cheerful and jarring after the silence). Anchor voice reads the headline. When the screen cracks to reveal the truth, the audio shifts to a single sustained low tone — like a flatline.

### Near-Miss Audio
- **TCAS alarm:** Sharp, synthetic "TRAFFIC, TRAFFIC" voice warning (real TCAS audio style)
- **Player heartbeat:** Audible heartbeat that accelerates during close calls
- **Resolution:** If you save it, a brief exhale sound. No celebration — just relief. The game never rewards you for surviving what shouldn't have happened.

---

## 9. ANIMATION PRINCIPLES

All animations follow two modes:

### Normal Mode: Precise and Mechanical
- Aircraft icons glide smoothly along paths
- Data tags update crisply
- UI transitions are clean, fast, no bounce or overshoot
- Everything communicates: "the system is working"

### Failure Mode: Violent and Organic
- Screen shake uses irregular, high-frequency displacement (not smooth sine wave — jagged, like actual impact)
- Debris follows physics-based trajectories with slight randomness
- Blood splatter uses procedural generation — never the same pattern twice
- Fire animations are hand-crafted frame-by-frame for maximum visceral impact despite vector style
- Smoke uses particle systems with turbulence

### The Transition Between Modes
The most important animation moment is the TRANSITION from precision to chaos. It should feel like a glass window shattering — one frame everything is orderly, the next frame everything is destroyed. No slow buildup to the crash animation. The violence is instantaneous and total, just like real crashes.

---

## 10. VISUAL SUMMARY

| Element | Normal State | Failure State |
|---|---|---|
| Background | Deep navy, clean | Red-tinged, shaking |
| Aircraft | Green vector icons, crisp | Fragmented debris, scattered |
| Radar screen | Clear, ordered | Blood-spattered, cracked |
| UI panels | Functional, lit | Flickering, "OFFLINE" labels |
| Audio | Calm radio chatter | Screams, static, silence |
| Typography | Monospaced, precise | Glitching, offset |
| Color palette | Navy/green/amber | Red/orange/black |
| Player's emotional state | Focused, in control | Horrified, guilty, angry at the system |
