import { COLORS, GAME_WIDTH, GAME_HEIGHT } from './constants.js';

export class CrashSequence {
    constructor(app, renderer, hud, audio) {
        this.app = app;
        this.renderer = renderer;
        this.hud = hud;
        this.audio = audio;
        this.active = false;
        this.phase = 0;
        this.timer = 0;
        this.particles = [];
        this.aircraftA = null;
        this.aircraftB = null;
        this.totalLivesLost = 0;
        this.livesDropped = 0;
        this.dropTimer = 0;
        this.onComplete = null;
        this.collisionX = 0;
        this.collisionY = 0;
        this.game = null;
    }

    trigger(aircraftA, aircraftB, game) {
        this.active = true;
        this.phase = 1;
        this.timer = 0;
        this.aircraftA = aircraftA;
        this.aircraftB = aircraftB;
        this.game = game;

        // Collision midpoint
        this.collisionX = (aircraftA.x + aircraftB.x) / 2;
        this.collisionY = (aircraftA.y + aircraftB.y) / 2;

        // Lives calculation
        this.totalLivesLost = aircraftA.passengers + aircraftB.passengers;
        this.livesDropped = 0;
        this.dropTimer = 0;

        this.audio.playCrashBoom();

        // Create debris particles (8-12)
        const numParticles = 8 + Math.floor(Math.random() * 5);
        this.particles = [];
        for (let i = 0; i < numParticles; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 100 + Math.random() * 200;
            this.particles.push({
                x: this.collisionX,
                y: this.collisionY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 10,
                size: 6 + Math.random() * 4,
                alpha: 1.0,
            });
        }
    }

    update(dt) {
        if (!this.active) return;

        this.timer += dt;

        // Clear effects layer each frame
        this.renderer.effectsLayer.removeChildren();

        // Phase 1: Impact (0-500ms)
        if (this.timer < 500) {
            this._drawImpact(dt);
            if (this.timer >= 500) {
                this.phase = 2;
            }
        }

        // Phase 2: Debris (500-2000ms)
        if (this.timer >= 500 && this.timer < 2000) {
            if (this.phase < 2) this.phase = 2;
            // Reset stage shake
            this.app.stage.x = 0;
            this.app.stage.y = 0;
            this._updateDebris(dt);
            this._drawDebris();
        }

        // Phase 3: Counter Drop (1000-3000ms) - runs concurrently with phase 2
        if (this.timer >= 1000 && this.timer < 3000) {
            if (this.phase < 3) this.phase = 3;
            this._updateCounterDrop(dt);
        }

        // Continue drawing debris during phase 3 if particles remain
        if (this.timer >= 2000 && this.timer < 3000 && this.particles.length > 0) {
            this._updateDebris(dt);
            this._drawDebris();
        }

        // Phase 4: Fade to Black (3000-5000ms)
        if (this.timer >= 3000 && this.timer < 5000) {
            if (this.phase < 4) {
                this.phase = 4;
                this.audio.playSilence();
            }
            // Safety reset
            if (this.timer >= 3500) {
                this.app.stage.x = 0;
                this.app.stage.y = 0;
            }
            this._drawFadeToBlack();
        }

        // Phase 5: Complete (5000ms+)
        if (this.timer >= 5000) {
            this.phase = 5;
            this.active = false;
            this.app.stage.x = 0;
            this.app.stage.y = 0;
            if (this.onComplete) {
                this.onComplete();
            }
        }
    }

    _drawImpact(dt) {
        const gfx = new PIXI.Graphics();

        // White flash
        if (this.timer < 50) {
            gfx.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
            gfx.fill({ color: 0xffffff, alpha: 1.0 });
        } else {
            const flashAlpha = Math.max(0, 1.0 - (this.timer - 50) / 450);
            if (flashAlpha > 0) {
                gfx.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
                gfx.fill({ color: 0xffffff, alpha: flashAlpha });
            }
        }

        // Screen shake
        const shakeMagnitude = 10 * (1 - this.timer / 500);
        this.app.stage.x = (Math.random() - 0.5) * 2 * shakeMagnitude;
        this.app.stage.y = (Math.random() - 0.5) * 2 * shakeMagnitude;

        // Fireball
        if (this.timer < 300) {
            const fireProgress = this.timer / 300;
            const fireRadius = 5 + fireProgress * 75;
            const fireAlpha = 1.0 - fireProgress;
            gfx.circle(this.collisionX, this.collisionY, fireRadius);
            gfx.fill({ color: COLORS.DANGER, alpha: fireAlpha });
        }

        this.renderer.effectsLayer.addChild(gfx);
    }

    _updateDebris(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt / 1000;
            p.y += p.vy * dt / 1000;
            p.vy += 200 * dt / 1000;
            p.rotation += p.rotationSpeed * dt / 1000;
            p.alpha -= dt / 1500;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    _drawDebris() {
        for (const p of this.particles) {
            const gfx = new PIXI.Graphics();

            // Lerp color from green (0x00ff88) to grey (0x666666) based on alpha
            const t = 1 - p.alpha; // 0 = green, 1 = grey
            const r = Math.round(0x00 + t * (0x66 - 0x00));
            const g = Math.round(0xff + t * (0x66 - 0xff));
            const b = Math.round(0x88 + t * (0x66 - 0x88));
            const color = (r << 16) | (g << 8) | b;

            // Draw small triangle
            const s = p.size;
            gfx.moveTo(0, -s);
            gfx.lineTo(-s * 0.6, s * 0.5);
            gfx.lineTo(s * 0.6, s * 0.5);
            gfx.closePath();
            gfx.fill({ color, alpha: Math.max(0, p.alpha) });

            gfx.x = p.x;
            gfx.y = p.y;
            gfx.rotation = p.rotation;

            this.renderer.effectsLayer.addChild(gfx);
        }
    }

    _updateCounterDrop(dt) {
        this.dropTimer += dt;

        // Drop one life every 30ms
        while (this.dropTimer >= 30 && this.livesDropped < this.totalLivesLost) {
            this.dropTimer -= 30;
            this.game.livesSaved = Math.max(0, this.game.livesSaved - 1);
            this.livesDropped++;
            this.audio.playCounterTick();

            // Add dropping class for red color
            const livesEl = document.getElementById('hud-lives');
            if (livesEl) {
                livesEl.classList.add('dropping');
            }
        }

        // Update HUD to reflect changes
        this.hud.update(this.game, dt);
    }

    _drawFadeToBlack() {
        const progress = (this.timer - 3000) / 2000;
        const alpha = Math.min(1, Math.max(0, progress));

        const gfx = new PIXI.Graphics();
        gfx.rect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        gfx.fill({ color: 0x000000, alpha });
        this.renderer.effectsLayer.addChild(gfx);
    }
}
