import { REQUIRED_LANDINGS, LEVEL_DURATION } from './constants.js';

export class HUD {
    constructor() {
        this.container = document.getElementById('hud');
        this.clockEl = document.getElementById('hud-clock');
        this.timerEl = document.getElementById('hud-timer');
        this.landedEl = document.getElementById('hud-landed');
        this.livesEl = document.getElementById('hud-lives');
        this.gradeEl = document.getElementById('hud-grade');
        this.arrivalsListEl = document.getElementById('arrivals-list');
        this.departuresListEl = document.getElementById('departures-list');

        this.listUpdateTimer = 0;
        this.LIST_UPDATE_INTERVAL = 500;
    }

    update(game) {
        // Clock: real time HH:MM:SS
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        this.clockEl.textContent = `${hh}:${mm}:${ss}`;

        // Timer: elapsed M:SS / 5:00
        const elapsedSec = Math.floor(game.elapsed / 1000);
        const elapsedMin = Math.floor(elapsedSec / 60);
        const elapsedRemSec = elapsedSec % 60;
        const totalMin = Math.floor(LEVEL_DURATION / 60000);
        const totalSec = String(Math.floor((LEVEL_DURATION % 60000) / 1000)).padStart(2, '0');
        this.timerEl.textContent = `${elapsedMin}:${String(elapsedRemSec).padStart(2, '0')} / ${totalMin}:${totalSec}`;

        // Timer urgency colors
        const remaining = LEVEL_DURATION - game.elapsed;
        this.timerEl.classList.remove('timer-warning', 'timer-danger');
        if (remaining <= 30000) {
            this.timerEl.classList.add('timer-danger');
        } else if (remaining <= 60000) {
            this.timerEl.classList.add('timer-warning');
        }

        // Landed counter
        this.landedEl.textContent = `LANDED: ${game.planesLanded} / ${REQUIRED_LANDINGS}`;

        // Lives saved
        this.livesEl.textContent = game.livesSaved;

        // Safety grade
        const grade = this.getGrade(game.nearMisses);
        this.gradeEl.textContent = grade.text;
        this.gradeEl.className = grade.className;

        // Throttled list updates
        this.listUpdateTimer += 16; // approximate frame time
        if (this.listUpdateTimer >= this.LIST_UPDATE_INTERVAL) {
            this.listUpdateTimer = 0;
            this._updateArrivals(game.aircraft);
            this._updateDepartures(game.aircraft);
        }
    }

    _updateArrivals(aircraft) {
        const arrivals = aircraft.filter(a =>
            a.state === 'approaching' || a.state === 'holding' || a.state === 'assigned'
        );

        let html = '';
        for (const a of arrivals) {
            let classes = 'hud-entry';
            let holdText = '';

            if (a.state === 'holding' && a.holdingTime != null) {
                const holdSec = Math.floor(a.holdingTime / 1000);
                holdText = `${holdSec}s`;
                if (a.holdingTime > 120000) {
                    classes += ' holding-danger';
                } else if (a.holdingTime > 60000) {
                    classes += ' holding-warning';
                }
            }

            html += `<div class="${classes}">` +
                `<span class="callsign">${a.callsign}</span>` +
                (holdText ? `<span class="hold-time">${holdText}</span>` : '') +
                `<span class="passengers">${a.passengers}pax</span>` +
                `</div>`;
        }
        this.arrivalsListEl.innerHTML = html;
    }

    _updateDepartures(aircraft) {
        const departures = aircraft.filter(a => a.state === 'at_gate');

        let html = '';
        for (const a of departures) {
            html += `<div class="hud-entry">` +
                `<span class="callsign">${a.callsign}</span>` +
                `<span class="passengers">${a.passengers}pax</span>` +
                `</div>`;
        }
        this.departuresListEl.innerHTML = html;
    }

    getGrade(nearMisses) {
        if (nearMisses === 0) return { text: 'CLEAN', className: '' };
        if (nearMisses <= 2) return { text: 'C', className: 'grade-c' };
        if (nearMisses <= 4) return { text: 'B', className: 'grade-b' };
        return { text: 'A', className: 'grade-a' };
    }

    flashLives() {
        this.livesEl.classList.add('flash-green', 'flash');
        setTimeout(() => {
            this.livesEl.classList.remove('flash-green', 'flash');
        }, 300);
    }

    show() {
        this.container.style.display = 'block';
    }

    hide() {
        this.container.style.display = 'none';
    }
}
