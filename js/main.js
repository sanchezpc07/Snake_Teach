// js/main.js

class AppController {
    constructor() {
        this.currentView = 'authView';
        
        // Init UI
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('retryBtn').addEventListener('click', () => this.startGame());
        document.getElementById('backToMenuBtn').addEventListener('click', () => this.switchView('menuView'));
        document.getElementById('quitBtn').addEventListener('click', () => this.quitGame());

        // Setup Renderer
        window.Renderer.init();
        
        // Loop render initially (to show empty board until start)
        const idleRender = () => {
            if(!window.Game.isRunning) {
                window.Renderer.render();
                requestAnimationFrame(idleRender);
            }
        };
        idleRender();
    }

    switchView(viewId) {
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
            v.classList.add('hidden');
        });
        
        const target = document.getElementById(viewId);
        if (target) {
            target.classList.remove('hidden');
            // trigger reflow
            void target.offsetWidth;
            target.classList.add('active');
        }

        this.currentView = viewId;

        // Overlay visibility
        const overlay = document.getElementById('uiContainer');
        const hud = document.getElementById('gameHud');
        
        if (viewId === 'gameView') {
            overlay.classList.add('hidden');
            hud.classList.remove('hidden');
        } else {
            overlay.classList.remove('hidden');
            hud.classList.add('hidden');
        }
    }

    async startGame() {
        this.switchView('loadingView');

        const speedVal = parseInt(document.getElementById('gameSpeedSelect').value) || 10;
        window.GAME_CONFIG.game.speed = speedVal;

        const success = await window.AIControl.init(null);

        if (!success) {
            alert("No se pudo cargar el modelo AI o acceder a la cámara. Jugando con Teclado (Flechas/WASD).");
        }

        // Hide overlay and show HUD
        this.switchView('gameView');
        
        // Start Game Engine
        window.Game.start();
    }

    onGameOver(score) {
        window.AIControl.stop();
        document.getElementById('finalScoreVal').innerText = score;
        this.switchView('gameOverView');
    }

    quitGame() {
        // Pause and trigger Game Over manually
        window.Game.stop();
        window.AIControl.stop();
        this.switchView('menuView');
    }
}

// Start sequence when page loads
window.addEventListener('load', () => {
    window.MainApp = new AppController();
    // Auth initialization handled by auth.js already triggering the change based on session.
});
