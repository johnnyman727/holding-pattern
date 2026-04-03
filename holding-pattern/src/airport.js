import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';

export class Airport {
    constructor() {
        this.center = { x: 500, y: 400 };

        this.runways = [
            {
                id: '27L',
                label: '27L',
                x1: 300, y1: 340,
                x2: 700, y2: 340,
                width: 16,
                thresholdLeft: { x: 300, y: 340 },
                thresholdRight: { x: 700, y: 340 },
                occupied: false,
                occupiedBy: null,
            },
            {
                id: '27R',
                label: '27R',
                x1: 300, y1: 460,
                x2: 700, y2: 460,
                width: 16,
                thresholdLeft: { x: 300, y: 460 },
                thresholdRight: { x: 700, y: 460 },
                occupied: false,
                occupiedBy: null,
            },
        ];

        this.spawnPoints = [
            { id: 'N', x: 600, y: -30 },
            { id: 'S', x: 600, y: GAME_HEIGHT + 30 },
            { id: 'E', x: GAME_WIDTH + 30, y: 400 },
            { id: 'W', x: -30, y: 400 },
        ];

        this.gates = [
            { id: 'G1', x: 350, y: 620, occupied: false, aircraft: null },
            { id: 'G2', x: 450, y: 620, occupied: false, aircraft: null },
            { id: 'G3', x: 550, y: 620, occupied: false, aircraft: null },
            { id: 'G4', x: 650, y: 620, occupied: false, aircraft: null },
        ];
    }

    getAvailableGate() {
        return this.gates.find(g => !g.occupied) || null;
    }

    getRunwayById(id) {
        return this.runways.find(r => r.id === id);
    }
}
