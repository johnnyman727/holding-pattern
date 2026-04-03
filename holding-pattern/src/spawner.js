import { Aircraft } from './aircraft.js';
import {
    SPAWN_INTERVAL_START,
    SPAWN_INTERVAL_MIN,
    SPAWN_RAMP_DURATION,
    DEPARTURE_START_TIME,
} from './constants.js';

export class Spawner {
    constructor(airport) {
        this.airport = airport;
        this.spawnTimer = 0;
        this.departureTimer = 0;
    }

    getSpawnInterval(elapsed) {
        return SPAWN_INTERVAL_START + (SPAWN_INTERVAL_MIN - SPAWN_INTERVAL_START) * Math.min(elapsed / SPAWN_RAMP_DURATION, 1);
    }

    update(dt, elapsed, aircraftList) {
        this.spawnTimer += dt;

        if (this.spawnTimer >= this.getSpawnInterval(elapsed)) {
            const spawnPoints = this.airport.spawnPoints;
            const spawnPoint = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
            const arrival = Aircraft.createArrival(spawnPoint, this.airport.center);
            aircraftList.push(arrival);
            this.spawnTimer = 0;
        }

        if (elapsed >= DEPARTURE_START_TIME) {
            this.departureTimer += dt;

            if (this.departureTimer >= this.getSpawnInterval(elapsed) * 1.5) {
                const gate = this.airport.getAvailableGate();
                if (gate) {
                    const departure = Aircraft.createDeparture(gate);
                    gate.occupied = true;
                    gate.aircraft = departure;
                    aircraftList.push(departure);
                }
                this.departureTimer = 0;
            }
        }
    }
}
