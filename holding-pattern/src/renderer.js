import { COLORS } from './constants.js';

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
    }

    drawAirport(airport) {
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

    clearHighlights() {
        this.pathLayer.removeChildren();
    }

    clear() {
        this.pathLayer.removeChildren();
        this.aircraftLayer.removeChildren();
        this.effectsLayer.removeChildren();
    }
}
