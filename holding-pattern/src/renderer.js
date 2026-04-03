import { COLORS, HOLDING_RADIUS } from './constants.js';

export class Renderer {
    constructor(app, stage) {
        this.app = app;
        this.stage = stage;

        this.runwayLayer = new PIXI.Container();
        this.pathLayer = new PIXI.Container();
        this.aircraftLayer = new PIXI.Container();
        this.effectsLayer = new PIXI.Container();

        this.stage.addChild(this.runwayLayer);
        this.stage.addChild(this.pathLayer);
        this.stage.addChild(this.aircraftLayer);
        this.stage.addChild(this.effectsLayer);

        this.nearMissEffects = [];
    }

    drawAirport(airport) {
        this._airport = airport;
        // Draw runways
        for (const runway of airport.runways) {
            const rwyGfx = new PIXI.Graphics();
            const rwyWidth = runway.x2 - runway.x1;
            rwyGfx.rect(runway.x1, runway.y1 - runway.width / 2, rwyWidth, runway.width);
            rwyGfx.fill(COLORS.RUNWAY);

            // Dashed center line
            const dashLength = 20;
            const gapLength = 12;
            let cx = runway.x1 + 10;
            while (cx < runway.x2 - 10) {
                const end = Math.min(cx + dashLength, runway.x2 - 10);
                rwyGfx.rect(cx, runway.y1 - 1, end - cx, 2);
                rwyGfx.fill(COLORS.RUNWAY_MARKING);
                cx = end + gapLength;
            }

            // Threshold markings ("piano keys") at each end
            const thresholdLines = 4;
            const lineLength = 8;
            const lineSpacing = 4;

            // Left threshold
            for (let i = 0; i < thresholdLines; i++) {
                const offset = (i - (thresholdLines - 1) / 2) * lineSpacing;
                const cx = runway.x1 + 6;
                const cy = runway.y1 + offset;
                rwyGfx.rect(cx - 1, cy - lineLength / 2, 2, lineLength);
                rwyGfx.fill(COLORS.RUNWAY_MARKING);
            }

            // Right threshold
            for (let i = 0; i < thresholdLines; i++) {
                const offset = (i - (thresholdLines - 1) / 2) * lineSpacing;
                const cx = runway.x2 - 6;
                const cy = runway.y1 + offset;
                rwyGfx.rect(cx - 1, cy - lineLength / 2, 2, lineLength);
                rwyGfx.fill(COLORS.RUNWAY_MARKING);
            }

            this.runwayLayer.addChild(rwyGfx);

            // Runway labels
            const leftLabel = runway.id;
            const rightLabel = runway.id === '27L' ? '9R' : '9L';

            const leftText = new PIXI.Text({
                text: leftLabel,
                style: {
                    fontFamily: 'JetBrains Mono',
                    fontSize: 12,
                    fill: COLORS.RUNWAY_MARKING,
                },
            });
            leftText.anchor.set(1, 0.5);
            leftText.x = runway.x1 - 8;
            leftText.y = runway.y1;
            this.runwayLayer.addChild(leftText);

            const rightText = new PIXI.Text({
                text: rightLabel,
                style: {
                    fontFamily: 'JetBrains Mono',
                    fontSize: 12,
                    fill: COLORS.RUNWAY_MARKING,
                },
            });
            rightText.anchor.set(0, 0.5);
            rightText.x = runway.x2 + 8;
            rightText.y = runway.y1;
            this.runwayLayer.addChild(rightText);
        }

        // Draw gates
        const gateGfx = new PIXI.Graphics();
        for (const gate of airport.gates) {
            gateGfx.rect(gate.x - 3, gate.y - 3, 6, 6);
            gateGfx.fill(0x555555);
        }
        this.runwayLayer.addChild(gateGfx);
    }

    drawRunwayHighlight(runway, color) {
        const gfx = new PIXI.Graphics();
        const rwyWidth = runway.x2 - runway.x1;
        const padding = 4;
        gfx.rect(
            runway.x1 - padding,
            runway.y1 - runway.width / 2 - padding,
            rwyWidth + padding * 2,
            runway.width + padding * 2,
        );
        gfx.stroke({ color, width: 2 });
        this.pathLayer.addChild(gfx);
    }

    highlightRunways(runways) {
        for (const runway of runways) {
            this.drawRunwayHighlight(runway, COLORS.AIRCRAFT_ACTIVE);
        }
    }

    clearHighlights() {
        this.pathLayer.removeChildren();
    }

    flashRunwayWarning(runway) {
        // Flash the runway amber to indicate it's occupied
        const flash = { runway, timer: 600 };
        if (!this._runwayWarnings) this._runwayWarnings = [];
        this._runwayWarnings.push(flash);
    }

    clear() {
        this.pathLayer.removeChildren();
        this.aircraftLayer.removeChildren();
        this.effectsLayer.removeChildren();
        this.nearMissEffects = [];
        this._runwayWarnings = [];
    }

    drawAircraft(aircraft, nearMiss = false) {
        const container = new PIXI.Container();

        // Determine color and alpha based on state
        let color = COLORS.AIRCRAFT_ACTIVE;
        let alpha = 1.0;

        if (nearMiss) {
            // Flash red during near-miss
            const flash = Math.sin(Date.now() / 80) > 0;
            color = flash ? COLORS.DANGER : COLORS.AIRCRAFT_ACTIVE;
        } else if (aircraft.state === 'holding') {
            color = COLORS.AIRCRAFT_HOLDING;
            // Faster pulse when holding longer
            const pulseSpeed = aircraft.holdingTime > 60000 ? 150 : 300;
            alpha = Math.sin(Date.now() / pulseSpeed) * 0.3 + 0.7;
        } else if (aircraft.state === 'at_gate') {
            color = COLORS.AIRCRAFT_ACTIVE;
            alpha = 0.5;
        }

        // Selection ring
        if (aircraft.selected === true) {
            const ring = new PIXI.Graphics();
            ring.circle(0, 0, 18);
            const pulseAlpha = Math.sin(Date.now() / 300) * 0.3 + 0.7;
            ring.stroke({ color: 0xffffff, width: 1.5, alpha: pulseAlpha });
            ring.x = aircraft.x;
            ring.y = aircraft.y;
            container.addChild(ring);
        }

        // Trail dots for approaching/assigned aircraft
        if (aircraft.trail && aircraft.trail.length > 0) {
            const trailGfx = new PIXI.Graphics();
            const alphas = [0.05, 0.1, 0.2, 0.3];
            for (let i = 0; i < aircraft.trail.length; i++) {
                const t = aircraft.trail[i];
                const a = alphas[i] || 0.05;
                trailGfx.circle(t.x, t.y, 2);
                trailGfx.fill({ color: color, alpha: a });
            }
            container.addChild(trailGfx);
        }

        // Holding orbit path
        if (aircraft.state === 'holding') {
            const effectiveRadius = HOLDING_RADIUS + (aircraft.holdingIndex || 0) * 20;
            const orbitGfx = new PIXI.Graphics();
            const cx = aircraft.holdingCenter.x;
            const cy = aircraft.holdingCenter.y;
            const segments = 32;
            const dashRatio = 0.5;
            for (let i = 0; i < segments; i++) {
                const startAngle = (i / segments) * Math.PI * 2;
                const endAngle = ((i + dashRatio) / segments) * Math.PI * 2;
                const sx = cx + Math.cos(startAngle) * effectiveRadius;
                const sy = cy + Math.sin(startAngle) * effectiveRadius;
                const ex = cx + Math.cos(endAngle) * effectiveRadius;
                const ey = cy + Math.sin(endAngle) * effectiveRadius;
                orbitGfx.moveTo(sx, sy);
                orbitGfx.lineTo(ex, ey);
            }
            orbitGfx.stroke({ color: COLORS.AIRCRAFT_HOLDING, width: 1, alpha: 0.5 });
            container.addChild(orbitGfx);
        }

        // Chevron shape
        const g = new PIXI.Graphics();
        g.moveTo(8, 0);
        g.lineTo(-6, -6);
        g.lineTo(-4, 0);
        g.lineTo(-6, 6);
        g.closePath();
        g.fill({ color: color, alpha: alpha });
        g.x = aircraft.x;
        g.y = aircraft.y;
        g.rotation = aircraft.heading;
        container.addChild(g);

        // Data tag - color reflects holding urgency
        let tagColor = 0xffffff;
        if (aircraft.state === 'holding') {
            if (aircraft.holdingTime > 120000) {
                tagColor = COLORS.DANGER;
            } else if (aircraft.holdingTime > 60000) {
                tagColor = COLORS.WARNING;
            }
        }
        const tag = new PIXI.Text({
            text: `${aircraft.callsign} ${aircraft.type}`,
            style: {
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 10,
                fill: tagColor,
            },
        });
        tag.x = aircraft.x + 15;
        tag.y = aircraft.y - 5;
        container.addChild(tag);

        this.aircraftLayer.addChild(container);
    }

    drawRunwayGlow(airport) {
        for (const runway of airport.runways) {
            if (!runway.occupied || !runway.occupiedBy) continue;

            const ac = runway.occupiedBy;
            const isArrival = ac.state === 'landing';
            const glowColor = isArrival ? COLORS.AIRCRAFT_ACTIVE : COLORS.WARNING;
            const pulseAlpha = Math.sin(Date.now() / 400) * 0.1 + 0.25;

            const gfx = new PIXI.Graphics();
            const rwyWidth = runway.x2 - runway.x1;
            const padding = 6;
            gfx.rect(
                runway.x1 - padding,
                runway.y1 - runway.width / 2 - padding,
                rwyWidth + padding * 2,
                runway.width + padding * 2,
            );
            gfx.stroke({ color: glowColor, width: 2, alpha: pulseAlpha });
            this.pathLayer.addChild(gfx);
        }
    }

    drawApproachPath(aircraft) {
        if (aircraft.state !== 'assigned' || !aircraft.assignedRunway) return;

        const gfx = new PIXI.Graphics();
        const threshold = aircraft.assignedRunway.thresholdLeft;
        const dx = threshold.x - aircraft.x;
        const dy = threshold.y - aircraft.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const dashLen = 4;
        const gapLen = 8;
        const segLen = dashLen + gapLen;
        const numSegs = Math.floor(dist / segLen);

        const ux = dx / dist;
        const uy = dy / dist;

        for (let i = 0; i < numSegs; i++) {
            const startD = i * segLen;
            const endD = startD + dashLen;
            gfx.moveTo(aircraft.x + ux * startD, aircraft.y + uy * startD);
            gfx.lineTo(aircraft.x + ux * endD, aircraft.y + uy * endD);
        }
        gfx.stroke({ color: COLORS.AIRCRAFT_ACTIVE, width: 1 });

        this.pathLayer.addChild(gfx);
    }

    addNearMissEffect(aircraftA, aircraftB) {
        const midX = (aircraftA.x + aircraftB.x) / 2;
        const midY = (aircraftA.y + aircraftB.y) / 2;
        this.nearMissEffects.push({
            aircraftA,
            aircraftB,
            timer: 500,
            midX,
            midY,
        });
    }

    updateAircraft(aircraftList, dt) {
        this.aircraftLayer.removeChildren();
        this.pathLayer.removeChildren();
        this.effectsLayer.removeChildren();

        // Build a set of aircraft currently in a near-miss for color override
        const nearMissAircraft = new Set();
        for (const effect of this.nearMissEffects) {
            nearMissAircraft.add(effect.aircraftA);
            nearMissAircraft.add(effect.aircraftB);
        }

        // Active runway glow
        if (this._airport) {
            this.drawRunwayGlow(this._airport);
        }

        for (const aircraft of aircraftList) {
            if (!aircraft.isActive()) continue;

            if (nearMissAircraft.has(aircraft)) {
                this.drawAircraft(aircraft, true);
            } else {
                this.drawAircraft(aircraft);
            }

            if (aircraft.state === 'assigned') {
                this.drawApproachPath(aircraft);
            }
        }

        // Draw runway warning flashes
        if (this._runwayWarnings) {
            for (let i = this._runwayWarnings.length - 1; i >= 0; i--) {
                const w = this._runwayWarnings[i];
                w.timer -= (dt || 16);
                if (w.timer <= 0) {
                    this._runwayWarnings.splice(i, 1);
                    continue;
                }
                // Pulsing amber highlight
                const pulseAlpha = Math.sin((1 - w.timer / 600) * Math.PI * 4) * 0.4 + 0.4;
                const gfx = new PIXI.Graphics();
                const rwyWidth = w.runway.x2 - w.runway.x1;
                const padding = 6;
                gfx.rect(
                    w.runway.x1 - padding,
                    w.runway.y1 - w.runway.width / 2 - padding,
                    rwyWidth + padding * 2,
                    w.runway.width + padding * 2,
                );
                gfx.fill({ color: COLORS.WARNING, alpha: pulseAlpha * 0.3 });
                gfx.stroke({ color: COLORS.WARNING, width: 2, alpha: pulseAlpha });
                this.effectsLayer.addChild(gfx);
            }
        }

        // Draw near-miss effects
        for (let i = this.nearMissEffects.length - 1; i >= 0; i--) {
            const effect = this.nearMissEffects[i];
            effect.timer -= (dt || 16);

            if (effect.timer <= 0) {
                this.nearMissEffects.splice(i, 1);
                continue;
            }

            // Pulsing amber diamond at midpoint
            const progress = 1 - (effect.timer / 500);
            const scale = 1 + Math.sin(progress * Math.PI * 4) * 0.3;
            const alpha = effect.timer / 500; // fade out over duration

            const diamond = new PIXI.Graphics();
            const size = 15 * scale;
            diamond.moveTo(effect.midX, effect.midY - size);       // top
            diamond.lineTo(effect.midX + size, effect.midY);       // right
            diamond.lineTo(effect.midX, effect.midY + size);       // bottom
            diamond.lineTo(effect.midX - size, effect.midY);       // left
            diamond.closePath();
            diamond.fill({ color: COLORS.WARNING, alpha: alpha });
            diamond.stroke({ color: COLORS.WARNING, width: 2, alpha: alpha });

            this.effectsLayer.addChild(diamond);
        }
    }
}
