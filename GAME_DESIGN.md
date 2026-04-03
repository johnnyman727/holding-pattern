# HOLDING PATTERN — Game Design Document

*A satirical air traffic control game about systemic failure, inspired by Overcooked*

**Tagline:** *You're not bad at your job. Your job is impossible.*

---

## 1. CONCEPT

The player is an air traffic controller at a series of US airports. Each level starts manageable — and then the system fails you. Staff gets cut, equipment breaks, weather rolls in, and the planes never stop coming. The game recreates the real conditions behind actual aviation incidents to build empathy for controllers and raise awareness of the crisis in US air traffic control.

The satire punches UP — at the bureaucracy, budget cuts, and political failures — never at the controllers themselves.

---

## 2. CORE GAMEPLAY

### The Screen
Top-down stylized radar view of an airport. Runways, taxiways, and surrounding airspace are visible. Planes appear as blips at screen edges (arrivals) or at gates (departures).

### Moment-to-Moment Actions
- **Click a plane → assign a runway or heading.** Drag to draw approach paths or click runway buttons.
- **Sequence the queue.** Planes stack in holding patterns if runways are full. Too many holding = delays = cost.
- **Manage ground traffic.** Fire trucks, de-icing vehicles, and maintenance carts need to cross active runways. Click to grant/deny crossing clearance.
- **Switch radio frequencies.** You can only "hear" (see full status of) aircraft on your active frequency. Other frequencies keep moving blind. Tab between them to maintain awareness.

### The Feel
Spinning plates. Each individual task is simple. The overwhelm comes from quantity and simultaneity. The game rhythm is: scan → prioritize → act → scan again.

---

## 3. STRESS ESCALATION SYSTEMS

Instead of Overcooked's moving kitchens, our chaos comes from real systemic failures:

### Staffing Cuts
Levels begin with reasonable workload. Mid-level memos consolidate positions into yours. By late game, you're handling tower, ground, and clearance delivery simultaneously — alone.

### Equipment Failures
- Radar flickers or sectors go dark for 10-second intervals
- Ground vehicle transponders stop working (vehicles become invisible)
- ASDE-X safety alert system goes offline (no automatic collision warnings)
- Memo: *"Replacement parts on backorder. Estimated delivery: 14 months."*

### Weather Events
- Fog: lose visual on runway surface, ground positions tracked by memory only
- Thunderstorms: force mid-approach route changes
- Ice: de-icing trucks add ground traffic that needs runway access

### Government Shutdown
Special event. Morale meter drains. Response times slow (simulating fatigue from unpaid work). Colleagues call in sick. News ticker: *"Day 14 of shutdown. Controllers continue to work without pay."*

### Fatigue System
Focus meter depletes over time. When low:
- Click accuracy drops (small random input offset)
- UI gets subtly blurrier
- Simulates the real 2.3-hours-of-sleep-before-midnight-shift problem
- Player can "take a break" but planes don't stop — return to a messier board

### DOGE Inspector
Popup character who "evaluates efficiency" and removes tools or closes radar feeds. Accompanied by memos about cost savings.

---

## 4. SATIRICAL FRAMING

### Between-Level Memos
Primary narrative device. Bureaucratic, darkly funny:
- *"Congratulations on your safety record! As a reward, your facility's staffing request has been deprioritized."*
- *"New policy: midnight shift positions will be consolidated effective immediately. This will save taxpayers $2.3M annually."*
- *"Your facility's equipment upgrade has been rescheduled to FY2034."*
- *"A congressional delegation will be touring the facility Tuesday. Please ensure all operations appear nominal."*

### News Ticker
Running crawl during gameplay with real-style headlines:
- Airlines posting record profits
- Politicians calling the system "the safest in the world"
- ATC budgets stagnating
- Airport delay reports

### The Blame Screen
When an incident occurs, instead of simple "Game Over":
1. Mock news broadcast blaming the controller
2. Then: the game reveals the real conditions (staffing level, equipment status, hours worked)
3. The gap between public narrative and reality IS the empathy engine

### Controller's Locker
Between-level hub. Personal touches: family photos, union flyer, coffee mug, sticky note reading "243 days since last raise." Humanizes without dialogue.

---

## 5. LEVEL DESIGNS (Based on Real Incidents)

### Level 1 — "Welcome to the Tower" (Tutorial)
Full staff, working equipment, calm day. Teaches all mechanics. Easy to succeed.
**Point:** *This is how the job is supposed to work.*

### Level 2 — "JFK Crossing" (January 13, 2023)
Busy multi-runway airport. A departure rolling when another plane crosses. Teaches runway conflict awareness.
**Real incident:** Delta takeoff, American 777 crosses runway. 1,400 feet separation.

### Level 3 — "Austin Fog" (February 4, 2023)
Dense fog introduced — can't see runway surface. Landing and takeoff converging on same runway. Track positions from memory.
**Real incident:** FedEx 767 vs. Southwest 737. 150 feet apart.

### Level 4 — "San Diego Squeeze" (August 11, 2023)
Single-runway airport, high traffic. A moment's inattention = two planes on same strip.
**Real incident:** Cessna passes 100 feet over Southwest 737 on runway.

### Level 5 — "Budget Day" (First Staffing Cut)
First memo removes your ground controller. You now manage air AND ground. Traffic stays the same.
**Point:** First time most players feel "oh no."

### Level 6 — "O'Hare Rodeo" (2024)
Ground vehicle chaos. City trucks appear on runways without warning. Manage unauthorized incursions while keeping air traffic moving. Comedy-of-errors energy.
**Real incident:** 21 runway incursions at O'Hare in 2024.

### Level 7 — "Syracuse Scramble" (July 8, 2024)
Two regional jets, same runway — one landing, one departing. Split-second timing.
**Real incident:** Two CRJ-900s, 725 feet apart. Caught on police dashcam.

### Level 8 — "Shutdown"
Government shutdown special. Morale drains, colleagues sick, fatigue builds faster. Traffic unchanged.
**Real context:** October-November 2025 government shutdown.

### Level 9 — "Newark Crossroads" (March 2026)
Intersecting runways. Two heavy aircraft converging. Seconds to issue go-around.
**Real incident:** Alaska 737 vs. FedEx 777, go-around at 150 feet, 300 feet separation.

### Level 10 — "Potomac" (January 29, 2025)
**The hardest story level.** Reagan National, night. Helicopter and commercial traffic on separate frequencies (can only monitor one at a time). Military helicopters on a route with 75 feet vertical separation from approach path. Supervisor combined your positions. 21 aircraft. Helicopter altimeter is wrong but you don't know it. **Nearly unwinnable by design.**
**Real incident:** 67 people killed. NTSB called it "100% avoidable."

### Level 11 — "LaGuardia Midnight" (March 22-23, 2026)
**The capstone.** United 737 aborts takeoff twice. Dispatch fire truck. Air Canada on final approach. Clear truck to cross — then realize the plane is seconds away. Truck invisible on safety system (no transponder). Alone, handling multiple positions early.
**Real incident:** 2 pilots killed.

### Epilogue — "Fully Staffed"
Replay an earlier hard level with full staff, working equipment, proper rest. Almost relaxingly easy. Title card: ***"This is what adequate funding looks like."***

---

## 6. SCORING & PROGRESSION

### Lives Saved (Not Points)
Every safe landing shows passenger count. Running total = people who got home safe. Human stakes, not gamification.

### Safety Grades (Not Stars)
NTSB-style classification per level:
- **Category A** — catastrophic near-miss
- **Category B** — significant risk
- **Category C** — minor incursion
- **Clean** — no incidents (very hard on later levels)

### The Board (Post-Level Review)
Replay of your worst moment with overlay: what a fully-staffed facility would have looked like. Two timelines side by side.

### Facts Unlocks
After each incident level, unlock factual page: what really happened, sourced from NTSB reports, with the controller's perspective highlighted. Links to real investigations.

---

## 7. MULTIPLAYER (CO-OP)

Like Overcooked, the magic is playing with friends:
- Player 1: tower control. Player 2: ground control.
- Staffing cut memo → Player 2's position eliminated. They watch while Player 1 scrambles.
- Players on different frequencies, can't see each other's traffic. Frantic verbal communication mimics real ATC coordination.
- **Hardest solo — which is the point.**

---

## 8. VISUAL STYLE

See **VISUAL_STYLE_GUIDE.md** for the complete visual direction.

**Summary:** Clean vector art on dark radar backgrounds — modern, minimal, precise. The sterile professionalism of the UI makes crash sequences hit exponentially harder. Failures are violent, visceral, and maximum shock value: screen-shaking explosions, blood splatter ON the radar display (breaking the fourth wall), distorted radio screams, and a passenger count that ticks down life by life. The contrast between clinical calm and sudden carnage is the game's visual thesis: everything looks fine until it very suddenly isn't.

---

## 9. ACCESSIBILITY

**Story Mode:** Reduced difficulty for players who want narrative without intense mechanical challenge. The message is too important to gate behind skill.

---

## 10. TONE GUIDE

- **Satire targets:** Congress, FAA bureaucracy, DOGE, airline industry profits, budget cuts
- **Never targets:** Individual controllers, union workers, the profession itself
- **Emotional arc:** Confidence → pressure → overwhelm → failure → understanding → empathy
- **The takeaway:** Controllers aren't failing. They're being failed.

---

## 11. REAL-WORLD IMPACT

### End Credits
Rolling statistics: staffing shortages, incident counts, controller mental health data. Links to NATCA, NTSB reports, and ways to contact representatives about ATC funding.

### Call to Action
*"The people keeping you safe in the sky need your help on the ground."*

---

## SOURCES & RESEARCH

All incident details sourced from NTSB investigations, FAA reports, Congressional testimony, and news coverage. Key sources include:
- NTSB Final Report on 2025 Potomac River Collision (Feb 2026)
- GAO Reports on ATC Staffing Shortages
- NATCA Congressional Testimony (Nick Daniels, March 2025)
- FAA Runway Safety Statistics (2023-2026)
- SIU Research on Controller Mental Health (July 2025)
