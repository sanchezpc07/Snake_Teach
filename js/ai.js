// js/ai.js
class AIManager {
    constructor() {
        this.model = null;
        this.webcam = null;
        this.maxPredictions = 0;
        this.isPredicting = false;
        this.currentDirection = null; // up, down, left, right
    }

    async init(modelURL) {
        if (!modelURL) modelURL = window.GAME_CONFIG.ai.defaultModelURL;
        if (!modelURL.endsWith('/')) modelURL += '/';

        const modelURLFull = modelURL + "model.json";
        const metadataURLFull = modelURL + "metadata.json";

        try {
            // Load model
            this.model = await tmImage.load(modelURLFull, metadataURLFull);
            this.maxPredictions = this.model.getTotalClasses();

            // Setup Webcam
            const flip = true; 
            this.webcam = new tmImage.Webcam(200, 200, flip); // width, height, flip
            await this.webcam.setup(); // request access to the webcam
            await this.webcam.play();

            // Append webcam canvas
            const container = document.getElementById("webcam-container");
            container.innerHTML = '';
            container.appendChild(this.webcam.canvas);

            this.isPredicting = true;
            window.requestAnimationFrame(() => this.loop());
            return true;
        } catch (error) {
            console.error("No se pudo iniciar la cámara o modelo:", error);
            // We can gracefully fallback to keyboard mode.
            return false;
        }
    }

    async loop() {
        if (!this.isPredicting) return;
        this.webcam.update(); // update the webcam frame
        await this.predict();
        window.requestAnimationFrame(() => this.loop());
    }

    stop() {
        this.isPredicting = false;
        if (this.webcam) {
            this.webcam.stop();
        }
    }

    async predict() {
        if (!this.model) return;
        
        // Find greatest prediction
        const predictions = await this.model.predict(this.webcam.canvas);
        
        let highestAction = "Ninguna";
        let highestProb = 0;

        predictions.forEach(p => {
            if (p.probability > highestProb) {
                highestProb = p.probability;
                highestAction = p.className.toLowerCase();
            }
        });

        // Update UI
        document.getElementById('predictionResult').innerText = highestAction;
        document.getElementById('predictionProb').innerText = (highestProb * 100).toFixed(0) + '%';

        // Set direction if confidence is high and match keywords
        if (highestProb >= 0.7) {
            if (highestAction.includes('arriba') || highestAction.includes('up')) {
                this.currentDirection = 'UP';
            } else if (highestAction.includes('abajo') || highestAction.includes('down')) {
                this.currentDirection = 'DOWN';
            } else if (highestAction.includes('izquierda') || highestAction.includes('left')) {
                this.currentDirection = 'LEFT';
            } else if (highestAction.includes('derecha') || highestAction.includes('right')) {
                this.currentDirection = 'RIGHT';
            }
        }
    }

    getDirection() {
        return this.currentDirection;
    }
}

window.AIControl = new AIManager();
