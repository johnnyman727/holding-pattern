import { Spawner } from './spawner.js';
import { CollisionDetector } from './collision.js';
import { CrashSequence } from './crash.js';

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

        // Wire up retry button
        const retryBtn = document.getElementById('btn-retry');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                document.getElementById('level-over').classList.add('hidden');
                this.renderer.clear();
                this.renderer.drawAirport(this.airport);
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
        this.elapsed += dt;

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
        }
        aircraft.assignRunway(runway);
        this.deselectAll();
        this.audio.playAssign();
    }

    clearForTakeoff(aircraft, runway) {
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
