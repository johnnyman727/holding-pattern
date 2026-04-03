import { COLORS, GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { Airport } from './airport.js';
import { Renderer } from './renderer.js';
import { Game } from './game.js';
import { InputHandler } from './input.js';
import { HUD } from './hud.js';
import { AudioManager } from './audio.js';

let app;
let game;

async function init() {
    app = new PIXI.Application();
    await app.init({
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        background: COLORS.BG,
        antialias: true,
    });

    document.getElementById('game-container').appendChild(app.canvas);

    const airport = new Airport();
    const renderer = new Renderer(app, app.stage);
    renderer.drawAirport(airport);

    const hud = new HUD();
    const audio = new AudioManager();
    game = new Game(app, airport, renderer, hud, audio);

    const input = new InputHandler(app.canvas, game, airport, renderer);

    // Register game loop ticker
    app.ticker.add((ticker) => game.update(ticker.deltaMS));

    // Boot sequence animation
    const bootLines = document.querySelectorAll('.boot-line');
    const startButton = document.getElementById('start-button');
    bootLines.forEach((line) => {
        const delay = parseInt(line.dataset.delay, 10) || 0;
        setTimeout(() => line.classList.add('visible'), delay);
    });
    setTimeout(() => startButton.classList.add('visible'), 2000);

    // Wire up start button with fade transition
    const startScreen = document.getElementById('start-screen');
    startButton.addEventListener('click', () => {
        audio.init();
        startScreen.classList.add('fading');
        setTimeout(() => {
            startScreen.style.display = 'none';
            game.start();
        }, 300);
    });

    console.log('Holding Pattern initialized');
}

init();
