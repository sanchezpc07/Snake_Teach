// js/game.js
class GameEngine {
    constructor() {
        this.boardSize = window.GAME_CONFIG.game.boardSize;
        this.speed = window.GAME_CONFIG.game.speed;
        
        this.snake = [];
        this.food = {x: 0, y: 0};
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0}; // To prevent reversing immediately
        
        this.score = 0;
        this.isRunning = false;
        this.lastUpdateTime = 0;

        // Fallback Keyboard Controls
        window.addEventListener('keydown', (e) => this.handleInput(e));
    }

    start() {
        this.speed = window.GAME_CONFIG.game.speed;

        // Init snake at center
        const startX = Math.floor(this.boardSize / 2);
        const startY = Math.floor(this.boardSize / 2);
        
        this.snake = [
            {x: startX, y: startY},
            {x: startX - 1, y: startY},
            {x: startX - 2, y: startY}
        ];
        
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.score = 0;
        document.getElementById('scoreVal').innerText = this.score;

        this.spawnFood();
        this.isRunning = true;
        this.lastUpdateTime = performance.now();
        window.requestAnimationFrame((time) => this.loop(time));
    }

    stop() {
        this.isRunning = false;
    }

    spawnFood() {
        let valid = false;
        while (!valid) {
            this.food = {
                x: Math.floor(Math.random() * this.boardSize),
                y: Math.floor(Math.random() * this.boardSize)
            };
            valid = true;
            for (let part of this.snake) {
                if (part.x === this.food.x && part.y === this.food.y) {
                    valid = false;
                    break;
                }
            }
        }
    }

    handleInput(e) {
        // Keyboard fallback
        const key = e.key.toLowerCase();
        
        if ((key === 'arrowup' || key === 'w') && this.direction.y !== 1) {
            this.nextDirection = {x: 0, y: -1};
        } else if ((key === 'arrowdown' || key === 's') && this.direction.y !== -1) {
            this.nextDirection = {x: 0, y: 1};
        } else if ((key === 'arrowleft' || key === 'a') && this.direction.x !== 1) {
            this.nextDirection = {x: -1, y: 0};
        } else if ((key === 'arrowright' || key === 'd') && this.direction.x !== -1) {
            this.nextDirection = {x: 1, y: 0};
        }
    }

    processAIInput() {
        const aiDir = window.AIControl.getDirection();
        if (!aiDir) return;

        if (aiDir === 'UP' && this.direction.y !== 1) {
            this.nextDirection = {x: 0, y: -1};
        } else if (aiDir === 'DOWN' && this.direction.y !== -1) {
            this.nextDirection = {x: 0, y: 1};
        } else if (aiDir === 'LEFT' && this.direction.x !== 1) {
            this.nextDirection = {x: -1, y: 0};
        } else if (aiDir === 'RIGHT' && this.direction.x !== -1) {
            this.nextDirection = {x: 1, y: 0};
        }
    }

    loop(time) {
        if (!this.isRunning) return;

        // Handle Rendering (Runs constantly for smooth camera/animations)
        window.Renderer.render();

        // Handle Logic updates
        const timeSinceLastUpdate = time - this.lastUpdateTime;
        const tickTime = 1000 / this.speed;

        if (timeSinceLastUpdate >= tickTime) {
            this.lastUpdateTime = time;
            this.processAIInput();
            
            // Apply Direction
            this.direction = this.nextDirection;

            // Calc New Head
            const head = this.snake[0];
            const newHead = { x: head.x + this.direction.x, y: head.y + this.direction.y };

            // Check Wall Collision
            if (newHead.x < 0 || newHead.x >= this.boardSize || newHead.y < 0 || newHead.y >= this.boardSize) {
                this.gameOver();
                return;
            }

            // Check Self Collision
            for (let part of this.snake) {
                if (part.x === newHead.x && part.y === newHead.y) {
                    this.gameOver();
                    return;
                }
            }

            this.snake.unshift(newHead);

            // Check Food Collision
            if (newHead.x === this.food.x && newHead.y === this.food.y) {
                this.score += 10;
                document.getElementById('scoreVal').innerText = this.score;
                this.spawnFood();

                // Increase speed slightly
                if (this.speed < 20) this.speed += 0.2;
            } else {
                this.snake.pop(); // Remove tail
            }
        }

        // Send to Renderer (so it moves meshes)
        window.Renderer.updateGameState(this.snake, this.food);

        window.requestAnimationFrame((time) => this.loop(time));
    }

    gameOver() {
        this.isRunning = false;
        console.log("Game Over. Score: ", this.score);
        
        // Save Score using AuthApp
        if(window.AuthApp) {
            window.AuthApp.saveScore(this.score);
        }

        // Notify Main
        if(window.MainApp) {
            window.MainApp.onGameOver(this.score);
        }
    }
}

window.Game = new GameEngine();
