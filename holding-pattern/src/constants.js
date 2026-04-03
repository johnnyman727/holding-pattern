export const COLORS = {
    BG: 0x0a0e1a,
    RUNWAY: 0x3a4a5c,
    RUNWAY_MARKING: 0xc8d0dc,
    AIRCRAFT_ACTIVE: 0x00ff88,
    AIRCRAFT_HOLDING: 0x00ccff,
    WARNING: 0xff8800,
    DANGER: 0xff2200,
    HUD_BG: 0x0a0e1a,
    HUD_BORDER: 0x3a4a5c,
    TEXT_PRIMARY: 0xc8d0dc,
    TEXT_GREEN: 0x00ff88,
};

export const AIRCRAFT_SPEED = 120;           // pixels per second
export const LANDING_DURATION = 3000;        // ms runway occupation
export const TAKEOFF_DURATION = 3000;        // ms
export const SPAWN_INTERVAL_START = 8000;    // ms
export const SPAWN_INTERVAL_MIN = 3000;      // ms
export const SPAWN_RAMP_DURATION = 240000;   // ms (4 minutes to reach min interval)
export const DEPARTURE_START_TIME = 60000;   // ms (departures begin at 1 min)
export const LEVEL_DURATION = 300000;        // ms (5 minutes)
export const REQUIRED_LANDINGS = 15;

export const HOLDING_RADIUS = 40;            // px, orbit radius
export const HOLDING_SPEED = 1.5;            // radians per second
export const HOLDING_ZONE_DISTANCE = 200;    // px from center, triggers holding

export const NEAR_MISS_DISTANCE = 80;        // px

export const PASSENGER_RANGE = [50, 250];

export const GAME_WIDTH = 1200;
export const GAME_HEIGHT = 800;
