import { Spawner } from './spawner.js';

export class Game {
    constructor(app, airport, renderer) {
        this.app = app;
        this.airport = airport;
        this.renderer = renderer;
        this.state = 'menu';
        this.aircraft = [];
        this.spawner = new Spawner(airport);
        this.elapsed = 0;
        this.livesSaved = 0;
        this.planesLanded = 0;
        this.nearMisses = 0;
        this.selectedAircraft = null;
        this.timeScale = 1.0;
    }

    start() {
        this.state = 'playing';
        this.aircraft = [];
        this.elapsed = 0;
        this.livesSaved = 0;
        this.planesLanded = 0;
        this.nearMisses = 0;
        this.selectedAircraft = null;
        this.spawner = new Spawner(this.airport);
    }

    update(dt) {
        if (this.state !== 'playing') return;

        dt *= this.timeScale;
        this.elapsed += dt;

        this.spawner.update(dt, this.elapsed, this.aircraft);

        this.aircraft.forEach(a => a.update(dt));

        // Check for newly landed aircraft
        for (const a of this.aircraft) {
            if (a.state === 'landed') {
                this.onAircraftLanded(a);
                a.state = 'removed';
            }
        }

        // Check for departed aircraft that were at gates: free the gate
        for (const a of this.aircraft) {
            if (a.state === 'departed' && !a.isArrival) {
                for (const gate of this.airport.gates) {
                    if (gate.aircraft === a) {
                        gate.occupied = false;
                        gate.aircraft = null;
                    }
                }
            }
        }

        this.aircraft = this.aircraft.filter(a => a.isActive());

        this.renderer.updateAircraft(this.aircraft);
    }

    onAircraftLanded(aircraft) {
        this.planesLanded++;
        this.livesSaved += aircraft.passengers;
    }

    selectAircraft(aircraft) {
        this.deselectAll();
        this.selectedAircraft = aircraft;
        aircraft.selected = true;
    }

    assignRunway(aircraft, runway) {
        aircraft.assignRunway(runway);
        this.deselectAll();
    }

    clearForTakeoff(aircraft, runway) {
        aircraft.clearForTakeoff(runway);
        this.deselectAll();
    }

    deselectAll() {
        if (this.selectedAircraft) {
            this.selectedAircraft.selected = false;
            this.selectedAircraft = null;
        }
        this.renderer.clearHighlights();
    }
}
