// js/render.js
class RenderManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.snakeMeshes = [];
        this.foodMesh = null;
        
        // Materials
        this.matHead = new THREE.MeshPhongMaterial({ color: window.GAME_CONFIG.game.colors.snakeHead, emissive: 0x005522 });
        this.matBody = new THREE.MeshPhongMaterial({ color: window.GAME_CONFIG.game.colors.snakeBody });
        this.matFood = new THREE.MeshPhongMaterial({ color: window.GAME_CONFIG.game.colors.food, emissive: 0x550000 });
        this.matWall = new THREE.MeshStandardMaterial({ color: window.GAME_CONFIG.game.colors.wall, roughness: 0.8 });
    }

    init() {
        const canvas = document.getElementById("gameCanvas");

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(window.GAME_CONFIG.game.colors.bg);
        this.scene.fog = new THREE.Fog(window.GAME_CONFIG.game.colors.bg, 30, 80);

        this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(20, 50, 20);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        // Grid (Board)
        const size = window.GAME_CONFIG.game.boardSize * window.GAME_CONFIG.game.tileSize;
        const gridHelper = new THREE.GridHelper(size, window.GAME_CONFIG.game.boardSize, 0x1e293b, 0x1e293b);
        gridHelper.position.y = -0.5;
        this.scene.add(gridHelper);

        // Floor Plane
        const planeGeo = new THREE.PlaneGeometry(size, size);
        const planeMat = new THREE.MeshStandardMaterial({ color: 0x020617, depthWrite: false });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = -0.6;
        plane.receiveShadow = true;
        this.scene.add(plane);

        // Walls
        this.createWalls(size);

        // OrbitControls (Optional for debug)
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;

        // Camera initial position (Isometric feel)
        this.camera.position.set(0, 40, 40);
        this.controls.target.set(0, 0, 0);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    createWalls(boardSizeObj) {
        const h = 2; // Wall height
        const thickness = 2;
        const halfSize = boardSizeObj / 2;

        const wallGeoH = new THREE.BoxGeometry(boardSizeObj + thickness*2, h, thickness);
        const wallGeoV = new THREE.BoxGeometry(thickness, h, boardSizeObj);

        const wTop = new THREE.Mesh(wallGeoH, this.matWall);
        wTop.position.set(0, 0, -halfSize - thickness/2);
        wTop.receiveShadow = true;

        const wBottom = new THREE.Mesh(wallGeoH, this.matWall);
        wBottom.position.set(0, 0, halfSize + thickness/2);
        wBottom.receiveShadow = true;

        const wLeft = new THREE.Mesh(wallGeoV, this.matWall);
        wLeft.position.set(-halfSize - thickness/2, 0, 0);
        wLeft.receiveShadow = true;

        const wRight = new THREE.Mesh(wallGeoV, this.matWall);
        wRight.position.set(halfSize + thickness/2, 0, 0);
        wRight.receiveShadow = true;

        this.scene.add(wTop, wBottom, wLeft, wRight);
    }

    updateGameState(snake, food) {
        const ts = window.GAME_CONFIG.game.tileSize;
        const bHalf = (window.GAME_CONFIG.game.boardSize / 2);

        // clear old meshes
        this.snakeMeshes.forEach(m => this.scene.remove(m));
        this.snakeMeshes = [];

        // create new snake meshes
        snake.forEach((segment, index) => {
            const geo = new THREE.BoxGeometry(ts * 0.9, ts * 0.9, ts * 0.9);
            const mesh = new THREE.Mesh(geo, index === 0 ? this.matHead : this.matBody);
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            // Map grid coords to world coords
            const wx = (segment.x - bHalf + 0.5) * ts;
            const wz = (segment.y - bHalf + 0.5) * ts;
            mesh.position.set(wx, ts/2 - 0.5, wz);

            this.scene.add(mesh);
            this.snakeMeshes.push(mesh);
        });

        // Update Food
        if (this.foodMesh) this.scene.remove(this.foodMesh);

        const geoFood = new THREE.SphereGeometry(ts * 0.4, 16, 16);
        this.foodMesh = new THREE.Mesh(geoFood, this.matFood);
        const fx = (food.x - bHalf + 0.5) * ts;
        const fz = (food.y - bHalf + 0.5) * ts;
        this.foodMesh.position.set(fx, ts/2 - 0.5 + Math.sin(Date.now() * 0.005) * 0.2, fz); // Bouncing food effect
        this.foodMesh.castShadow = true;
        this.scene.add(this.foodMesh);

        // Smooth camera follow on head
        if (snake.length > 0) {
            const targetX = (snake[0].x - bHalf + 0.5) * ts;
            const targetZ = (snake[0].y - bHalf + 0.5) * ts;

            this.controls.target.x += (targetX - this.controls.target.x) * 0.1;
            this.controls.target.z += (targetZ - this.controls.target.z) * 0.1;
        }

        this.controls.update();
    }

    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

window.Renderer = new RenderManager();
