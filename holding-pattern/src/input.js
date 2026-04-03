import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';

export class InputHandler {
    constructor(canvas, game, airport, renderer) {
        this.canvas = canvas;
        this.game = game;
        this.airport = airport;
        this.renderer = renderer;

        canvas.addEventListener('click', (e) => this.handleClick(e));
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            game.deselectAll();
        });
    }

    handleClick(event) {
        if (this.game.state !== 'playing') return;

        const rect = this.canvas.getBoundingClientRect();
        const rawX = event.clientX - rect.left;
        const rawY = event.clientY - rect.top;

        const scaleX = GAME_WIDTH / this.canvas.clientWidth;
        const scaleY = GAME_HEIGHT / this.canvas.clientHeight;
        const x = rawX * scaleX;
        const y = rawY * scaleY;

        const selected = this.game.selectedAircraft;

        if (selected === null) {
            // No aircraft selected -- try to select one
            const aircraft = this.findAircraftAtPosition(x, y, this.game.aircraft);
            if (aircraft) {
                this.game.selectAircraft(aircraft);
                this.renderer.highlightRunways(this.airport.runways);
            }
        } else {
            // Aircraft is selected -- check for runway click or other aircraft
            const runway = this.findRunwayAtPosition(x, y, this.airport.runways);

            if (runway) {
                if (selected.isArrival && (selected.state === 'approaching' || selected.state === 'holding')) {
                    this.game.assignRunway(selected, runway);
                } else if (!selected.isArrival && selected.state === 'at_gate') {
                    this.game.clearForTakeoff(selected, runway);
                } else {
                    this.game.deselectAll();
                }
            } else {
                // Check if clicking on a different aircraft
                const aircraft = this.findAircraftAtPosition(x, y, this.game.aircraft);
                if (aircraft && aircraft !== selected) {
                    this.game.selectAircraft(aircraft);
                    this.renderer.highlightRunways(this.airport.runways);
                } else {
                    this.game.deselectAll();
                }
            }
        }
    }

    findAircraftAtPosition(x, y, aircraftList) {
        const clickableStates = ['approaching', 'holding', 'at_gate'];
        let closest = null;
        let closestDist = 25;

        for (const ac of aircraftList) {
            if (!clickableStates.includes(ac.state)) continue;
            const dx = ac.x - x;
            const dy = ac.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < closestDist) {
                closestDist = dist;
                closest = ac;
            }
        }

        return closest;
    }

    findRunwayAtPosition(x, y, runways) {
        const padding = 15;

        for (const runway of runways) {
            const left = runway.x1 - padding;
            const right = runway.x2 + padding;
            const top = runway.y1 - runway.width / 2 - padding;
            const bottom = runway.y1 + runway.width / 2 + padding;

            if (x >= left && x <= right && y >= top && y <= bottom) {
                return runway;
            }
        }

        return null;
    }
}
