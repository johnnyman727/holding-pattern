import { COLORS, GAME_WIDTH, GAME_HEIGHT } from './constants.js';

async function init() {
    const app = new PIXI.Application();
    await app.init({
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        background: COLORS.BG,
        antialias: true,
    });

    document.getElementById('game-container').appendChild(app.canvas);

    console.log('Holding Pattern initialized');
}

init();
