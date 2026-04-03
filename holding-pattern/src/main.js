import { COLORS, GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { Airport } from './airport.js';
import { Renderer } from './renderer.js';

let app;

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

    // Wire up start button
    const startScreen = document.getElementById('start-screen');
    const startButton = document.getElementById('start-button');
    startButton.addEventListener('click', () => {
        startScreen.style.display = 'none';
    });

    console.log('Holding Pattern initialized');
}

init();
