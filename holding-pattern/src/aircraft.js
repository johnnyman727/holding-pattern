import {
    AIRCRAFT_SPEED,
    LANDING_DURATION,
    TAKEOFF_DURATION,
    HOLDING_RADIUS,
    HOLDING_SPEED,
    HOLDING_ZONE_DISTANCE,
    PASSENGER_RANGE,
    GAME_WIDTH,
    GAME_HEIGHT,
} from './constants.js';

let nextId = 1;

export class Aircraft {
    static AIRLINE_CODES = ['UAL', 'DAL', 'AAL', 'SWA', 'JBU', 'ASA', 'NKS', 'FFT', 'SKW', 'RPA'];
    static AIRCRAFT_TYPES = ['737', '738', 'A320', 'A321', 'E175', 'CRJ-900', '757', '767'];

    constructor() {
        this.id = nextId++;
        this.callsign = '';
        this.type = '';
        this.passengers = 0;
        this.x = 0;
        this.y = 0;
        this.heading = 0;
        this.speed = AIRCRAFT_SPEED;
        this.state = 'approaching';
        this.isArrival = true;
        this.assignedRunway = null;
        this.holdingAngle = 0;
        this.holdingCenter = { x: 0, y: 0 };
        this.stateTimer = 0;
        this.holdingTime = 0;
        this.holdingIndex = 0;
        this.selected = false;
        this.trail = [];
        this._trailTimer = 0;
    }

    static _generateCallsign() {
        const code = Aircraft.AIRLINE_CODES[Math.floor(Math.random() * Aircraft.AIRLINE_CODES.length)];
        const num = Math.floor(Math.random() * 900) + 100; // 100-999
        return `${code} ${num}`;
    }

    static _generateType() {
        return Aircraft.AIRCRAFT_TYPES[Math.floor(Math.random() * Aircraft.AIRCRAFT_TYPES.length)];
    }

    static _generatePassengers() {
        const [min, max] = PASSENGER_RANGE;
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static createArrival(spawnPoint, airportCenter) {
        const ac = new Aircraft();
        ac.callsign = Aircraft._generateCallsign();
        ac.type = Aircraft._generateType();
        ac.passengers = Aircraft._generatePassengers();
        ac.x = spawnPoint.x;
        ac.y = spawnPoint.y;
        ac.heading = ac.getHeadingTo(airportCenter.x, airportCenter.y);
        ac.state = 'approaching';
        ac.isArrival = true;
        ac._airportCenter = airportCenter;
        return ac;
    }

    static createDeparture(gate) {
        const ac = new Aircraft();
        ac.callsign = Aircraft._generateCallsign();
        ac.type = Aircraft._generateType();
        ac.passengers = Aircraft._generatePassengers();
        ac.x = gate.x;
        ac.y = gate.y;
        ac.state = 'at_gate';
        ac.isArrival = false;
        return ac;
    }

    update(dt) {
        const dtSec = dt / 1000;

        // Trail tracking for approaching/assigned aircraft
        if (this.state === 'approaching' || this.state === 'assigned') {
            this._trailTimer += dt;
            if (this._trailTimer >= 150) {
                this._trailTimer = 0;
                this.trail.push({ x: this.x, y: this.y });
                if (this.trail.length > 4) this.trail.shift();
            }
        } else if (this.trail.length > 0 && this.state !== 'holding') {
            this.trail = [];
        }

        switch (this.state) {
            case 'approaching':
                this._moveAlongHeading(dtSec);
                if (this._airportCenter) {
                    const dist = this._distanceTo(this._airportCenter.x, this._airportCenter.y);
                    if (dist <= HOLDING_ZONE_DISTANCE && !this.assignedRunway) {
                        this.state = 'holding';
                        this.holdingCenter = { x: this.x, y: this.y };
                        this.holdingAngle = 0;
                        this.trail = [];
                    }
                }
                break;

            case 'holding': {
                const effectiveRadius = HOLDING_RADIUS + this.holdingIndex * 20;
                this.holdingAngle += HOLDING_SPEED * dtSec;
                this.x = this.holdingCenter.x + Math.cos(this.holdingAngle) * effectiveRadius;
                this.y = this.holdingCenter.y + Math.sin(this.holdingAngle) * effectiveRadius;
                this.holdingTime += dt;
                break;
            }

            case 'assigned': {
                const threshold = this.assignedRunway.thresholdLeft;
                this.heading = this.getHeadingTo(threshold.x, threshold.y);
                this._moveAlongHeading(dtSec);
                if (this._distanceTo(threshold.x, threshold.y) <= 20) {
                    this.state = 'landing';
                    this.stateTimer = LANDING_DURATION;
                }
                break;
            }

            case 'landing': {
                const rwy = this.assignedRunway;
                const tL = rwy.thresholdLeft;
                const tR = rwy.thresholdRight;
                this.heading = this.getHeadingTo(tR.x, tR.y);
                this._moveAlongHeading(dtSec);
                this.stateTimer -= dt;
                if (this.stateTimer <= 0) {
                    this.state = 'landed';
                }
                break;
            }

            case 'landed':
                // Wait for game.js to process this state before removing
                break;

            case 'at_gate':
                // stationary
                break;

            case 'cleared': {
                const threshold = this.assignedRunway.thresholdLeft;
                this.heading = this.getHeadingTo(threshold.x, threshold.y);
                this._moveAlongHeading(dtSec);
                if (this._distanceTo(threshold.x, threshold.y) <= 20) {
                    this.state = 'takeoff_roll';
                    this.stateTimer = TAKEOFF_DURATION;
                }
                break;
            }

            case 'takeoff_roll': {
                const rwy = this.assignedRunway;
                const tR = rwy.thresholdRight;
                this.heading = this.getHeadingTo(tR.x, tR.y);
                this._moveAlongHeading(dtSec);
                this.stateTimer -= dt;
                if (this.stateTimer <= 0) {
                    this.state = 'departed';
                }
                break;
            }

            case 'departed':
                this._moveAlongHeading(dtSec);
                if (
                    this.x < -100 || this.x > GAME_WIDTH + 100 ||
                    this.y < -100 || this.y > GAME_HEIGHT + 100
                ) {
                    this.state = 'removed';
                }
                break;

            case 'removed':
                break;
        }
    }

    assignRunway(runway) {
        this.assignedRunway = runway;
        this.state = 'assigned';
        this.heading = this.getHeadingTo(runway.thresholdLeft.x, runway.thresholdLeft.y);
    }

    clearForTakeoff(runway) {
        this.assignedRunway = runway;
        this.state = 'cleared';
    }

    getHeadingTo(targetX, targetY) {
        return Math.atan2(targetY - this.y, targetX - this.x);
    }

    isOnRunway() {
        return this.state === 'landing' || this.state === 'takeoff_roll';
    }

    isActive() {
        return this.state !== 'removed';
    }

    _moveAlongHeading(dtSec) {
        this.x += Math.cos(this.heading) * this.speed * dtSec;
        this.y += Math.sin(this.heading) * this.speed * dtSec;
    }

    _distanceTo(tx, ty) {
        const dx = tx - this.x;
        const dy = ty - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
