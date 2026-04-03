import { Spawner } from './spawner.js';
import { CollisionDetector } from './collision.js';
import { CrashSequence } from './crash.js';
import { LEVEL_DURATION, REQUIRED_LANDINGS } from './constants.js';

export class Game {
    constructor(app, airport, renderer, hud, audio) {
        this.app = app;
        this.airport = airport;
        this.renderer = renderer;
        this.hud = hud;
        this.audio = audio;
        this.state = 'menu';
        this.aircraft = [];
        this.spawner = new Spawner(airport);
        this.collisionDetector = new CollisionDetector();
        this.elapsed = 0;
        this.livesSaved = 0;
        this.planesLanded = 0;
        this.nearMisses = 0;
        this.selectedAircraft = null;
        this.timeScale = 1.0;
        this.crashPair = null;
        this.timeDilationTimer = 0;
        this.crashSequence = new CrashSequence(app, renderer, hud, audio);

        // Wire up retry button (crash screen)
        const retryBtn = document.getElementById('btn-retry');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.reset();
                this.start();
            });
        }

        // Wire up replay button (win screen)
        const replayBtn = document.getElementById('btn-replay');
        if (replayBtn) {
            replayBtn.addEventListener('click', () => {
                this.reset();
                this.start();
            });
        }

        // Wire up retry button (timeout screen)
        const retryTimeoutBtn = document.getElementById('btn-retry-timeout');
        if (retryTimeoutBtn) {
            retryTimeoutBtn.addEventListener('click', () => {
                this.reset();
                this.start();
            });
        }
    }

    start() {
        this.audio.stopAll();
        this.state = 'playing';
        this.hud.show();
        this.aircraft = [];
        this.elapsed = 0;
        this.livesSaved = 0;
        this.planesLanded = 0;
        this.nearMisses = 0;
        this.selectedAircraft = null;
        this.spawner = new Spawner(this.airport);
        this.collisionDetector = new CollisionDetector();
        this.crashPair = null;
        this.timeScale = 1.0;
        this.timeDilationTimer = 0;

        this.audio.startAmbientHum();
        this.audio.startHeartbeat(60);
        this.audio.startRadioChatter();
    }

    reset() {
        this.state = 'menu';
        this.aircraft = [];
        this.elapsed = 0;
        this.livesSaved = 0;
        this.planesLanded = 0;
        this.nearMisses = 0;
        this.selectedAircraft = null;
        this.timeScale = 1.0;
        this.crashPair = null;
        this.timeDilationTimer = 0;

        // Stop crash sequence if active
        this.crashSequence.active = false;
        this.crashSequence.phase = 0;
        this.crashSequence.timer = 0;
        this.crashSequence.particles = [];
        this.crashSequence.onComplete = null;

        this.audio.stopAll();
        // Restore master volume after crash silence fade
        this.audio.setMasterVolume(0.5);

        // Hide all overlays
        for (const id of ['level-over', 'win-screen', 'timeout-screen']) {
            const el = document.getElementById(id);
            if (el) {
                el.classList.remove('visible');
                el.classList.add('hidden');
            }
        }

        // Remove lingering DOM classes
        const livesEl = document.getElementById('hud-lives');
        if (livesEl) livesEl.classList.remove('dropping');
        const timerEl = document.getElementById('hud-timer');
        if (timerEl) timerEl.classList.remove('timer-warning', 'timer-danger');

        // Reset stage position (may be offset from crash shake)
        this.app.stage.x = 0;
        this.app.stage.y = 0;

        // Reset airport runway/gate state
        for (const rwy of this.airport.runways) {
            rwy.occupied = false;
            rwy.occupiedBy = null;
        }
        for (const gate of this.airport.gates) {
            gate.occupied = false;
            gate.aircraft = null;
        }

        this.renderer.clear();
        this.renderer.drawAirport(this.airport);
    }

    getGrade(nearMisses) {
        if (nearMisses === 0) return 'CLEAN';
        if (nearMisses <= 2) return 'C';
        if (nearMisses <= 4) return 'B';
        return 'A';
    }

    formatTime(ms) {
        const totalSec = Math.floor(ms / 1000);
        const min = Math.floor(totalSec / 60);
        const sec = String(totalSec % 60).padStart(2, '0');
        return `${min}:${sec}`;
    }

    showWinScreen() {
        this.state = 'win';
        this.audio.stopAll();

        const grade = this.getGrade(this.nearMisses);
        const gradeEl = document.getElementById('win-grade');
        gradeEl.textContent = grade;
        gradeEl.className = '';
        if (grade === 'CLEAN') gradeEl.classList.add('grade-clean');
        else if (grade === 'C') gradeEl.classList.add('grade-c');
        else if (grade === 'B') gradeEl.classList.add('grade-b');
        else gradeEl.classList.add('grade-a');

        document.getElementById('win-landed').textContent = this.planesLanded;
        document.getElementById('win-lives').textContent = this.livesSaved;
        document.getElementById('win-near-misses').textContent = this.nearMisses;
        document.getElementById('win-time').textContent = this.formatTime(this.elapsed);

        const winOverlay = document.getElementById('win-screen');
        winOverlay.classList.remove('hidden');
        requestAnimationFrame(() => winOverlay.classList.add('visible'));
    }

    showTimeoutScreen() {
        this.state = 'lose';
        this.audio.stopAll();

        document.getElementById('timeout-landed').textContent = this.planesLanded;
        document.getElementById('timeout-required').textContent = REQUIRED_LANDINGS;
        document.getElementById('timeout-lives').textContent = this.livesSaved;

        const timeoutOverlay = document.getElementById('timeout-screen');
        timeoutOverlay.classList.remove('hidden');
        requestAnimationFrame(() => timeoutOverlay.classList.add('visible'));
    }

    update(rawDt) {
        if (this.state === 'crash') {
            this.crashSequence.update(rawDt);
            // Keep aircraft visible during crash
            this.renderer.updateAircraft(this.aircraft, rawDt);
            return;
        }

        if (this.state !== 'playing') return;

        // Time dilation: decrement timer with raw dt before scaling
        if (this.timeDilationTimer > 0) {
            this.timeDilationTimer -= rawDt;
            if (this.timeDilationTimer <= 0) {
                this.timeDilationTimer = 0;
                this.timeScale = 1.0;
            }
        }

        const dt = rawDt * this.timeScale;
        this.elapsed += rawDt;  // Level timer uses real time, unaffected by time dilation

        this.audio.setHeartbeatTempo(60 + this.aircraft.length * 5);

        this.spawner.update(dt, this.elapsed, this.aircraft);

        // Capture previous states before updating
        const prevStates = new Map();
        for (const a of this.aircraft) {
            prevStates.set(a, a.state);
        }

        this.aircraft.forEach(a => a.update(dt));

        // Detect state transitions and manage runway/gate lifecycle
        for (const a of this.aircraft) {
            const prev = prevStates.get(a);
            const curr = a.state;

            if (prev === curr) continue;

            // Holding pattern stacking: assign index based on how many are already holding
            if (curr === 'holding' && prev !== 'holding') {
                const holdingCount = this.aircraft.filter(ac => ac !== a && ac.state === 'holding').length;
                a.holdingIndex = holdingCount;
            }

            // Runway becomes occupied when landing or takeoff roll begins
            if (curr === 'landing' || curr === 'takeoff_roll') {
                if (a.assignedRunway) {
                    a.assignedRunway.occupied = true;
                    a.assignedRunway.occupiedBy = a;
                }
            }

            // Landing complete: score, free runway, mark removed
            if (curr === 'landed') {
                this.planesLanded++;
                this.livesSaved += a.passengers;
                this.hud.flashLives();
                this.audio.playLanding();
                if (a.assignedRunway) {
                    a.assignedRunway.occupied = false;
                    a.assignedRunway.occupiedBy = null;
                }
                a.state = 'removed';
            }

            // Takeoff complete: free runway
            if (curr === 'departed' && prev === 'takeoff_roll') {
                if (a.assignedRunway) {
                    a.assignedRunway.occupied = false;
                    a.assignedRunway.occupiedBy = null;
                }
            }

            // Departure aircraft removed or departed: free gate
            if ((curr === 'departed' || curr === 'removed') && !a.isArrival) {
                for (const gate of this.airport.gates) {
                    if (gate.aircraft === a) {
                        gate.occupied = false;
                        gate.aircraft = null;
                    }
                }
            }
        }

        // Collision detection
        const { collision, nearMisses } = this.collisionDetector.checkCollisions(this.aircraft);

        if (collision) {
            const [aircraftA, aircraftB] = collision;
            this.state = 'crash';
            this.crashPair = [aircraftA, aircraftB];
            console.log('COLLISION!', aircraftA.callsign, aircraftB.callsign);

            this.crashSequence.trigger(aircraftA, aircraftB, this);
            this.crashSequence.onComplete = () => {
                const overlay = document.getElementById('level-over');
                const countEl = document.getElementById('lives-lost-count');
                if (countEl) {
                    countEl.textContent = this.crashSequence.totalLivesLost;
                }
                if (overlay) {
                    overlay.classList.remove('hidden');
                    requestAnimationFrame(() => overlay.classList.add('visible'));
                }
            };
            return;
        }

        for (const [a, b] of nearMisses) {
            this.nearMisses++;
            console.log('NEAR MISS!', a.callsign, b.callsign);

            // Trigger time dilation
            this.timeScale = 0.5;
            this.timeDilationTimer = 500;

            // Trigger visual effect
            this.renderer.addNearMissEffect(a, b);

            this.audio.playConflictAlarm();
        }

        this.collisionDetector.update(dt);

        this.aircraft = this.aircraft.filter(a => a.isActive());

        this.renderer.updateAircraft(this.aircraft, rawDt);

        this.hud.update(this);

        // Win/lose check: time expired
        if (this.elapsed >= LEVEL_DURATION) {
            if (this.planesLanded >= REQUIRED_LANDINGS) {
                this.showWinScreen();
            } else {
                this.showTimeoutScreen();
            }
            return;
        }
    }

    selectAircraft(aircraft) {
        this.deselectAll();
        this.selectedAircraft = aircraft;
        aircraft.selected = true;
        this.audio.playClick();
    }

    assignRunway(aircraft, runway) {
        if (runway.occupied) {
            console.log('WARNING: Runway', runway.id, 'is currently occupied!');
            this.renderer.flashRunwayWarning(runway);
            this.deselectAll();
            return;
        }
        aircraft.assignRunway(runway);
        this.deselectAll();
        this.audio.playAssign();
    }

    clearForTakeoff(aircraft, runway) {
        if (runway.occupied) {
            console.log('WARNING: Runway', runway.id, 'is currently occupied!');
            this.renderer.flashRunwayWarning(runway);
            this.deselectAll();
            return;
        }
        aircraft.clearForTakeoff(runway);
        this.deselectAll();
        this.audio.playTakeoff();
    }

    deselectAll() {
        if (this.selectedAircraft) {
            this.selectedAircraft.selected = false;
            this.selectedAircraft = null;
        }
        this.renderer.clearHighlights();
    }
}
