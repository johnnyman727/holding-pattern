import { NEAR_MISS_DISTANCE } from './constants.js';

export class CollisionDetector {
    constructor() {
        this.nearMissCooldowns = new Map();
    }

    checkCollisions(aircraftList) {
        let collision = null;
        const nearMisses = [];

        // Collision check: both aircraft on the same runway
        for (let i = 0; i < aircraftList.length && !collision; i++) {
            const a = aircraftList[i];
            if (!a.isOnRunway()) continue;
            for (let j = i + 1; j < aircraftList.length; j++) {
                const b = aircraftList[j];
                if (!b.isOnRunway()) continue;
                if (a.assignedRunway && b.assignedRunway && a.assignedRunway.id === b.assignedRunway.id) {
                    collision = [a, b];
                    break;
                }
            }
        }

        // Near-miss check: aircraft in flight states that are too close
        const flightStates = new Set(['approaching', 'assigned', 'landing', 'takeoff_roll', 'holding']);
        const inFlight = aircraftList.filter(a => a.isActive() && flightStates.has(a.state));

        for (let i = 0; i < inFlight.length; i++) {
            for (let j = i + 1; j < inFlight.length; j++) {
                const a = inFlight[i];
                const b = inFlight[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < NEAR_MISS_DISTANCE) {
                    const pairKey = Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id);
                    if (!this.nearMissCooldowns.has(pairKey)) {
                        nearMisses.push([a, b]);
                        this.nearMissCooldowns.set(pairKey, 3000); // 3 seconds cooldown
                    }
                }
            }
        }

        return { collision, nearMisses };
    }

    update(dt) {
        for (const [key, remaining] of this.nearMissCooldowns) {
            const updated = remaining - dt;
            if (updated <= 0) {
                this.nearMissCooldowns.delete(key);
            } else {
                this.nearMissCooldowns.set(key, updated);
            }
        }
    }
}
