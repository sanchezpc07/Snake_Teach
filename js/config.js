// config.js
const SUPABASE_URL = 'https://fovbkjfudrlcwzbtnqhn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvdmJramZ1ZHJsY3d6YnRucWhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2OTczMDMsImV4cCI6MjA5MDI3MzMwM30.yEtQLKc1FF6s_66c4UtWXXAgbPD25fsL5Av_u5ENr1M';

const supabaseInstance = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const CONFIG = {
    game: {
        boardSize: 20,
        tileSize: 2,
        speed: 8, // tiles per second
        cameraOffset: { x: 0, y: 30, z: 30 },
        colors: {
            bg: 0x020617,
            grid: 0x1e293b,
            snakeHead: 0x00ff88,
            snakeBody: 0x00cc6a,
            food: 0xff4757,
            wall: 0x334155
        }
    },
    ai: {
        defaultModelURL: 'https://teachablemachine.withgoogle.com/models/bE5-T_TyO/' // User's custom Teachable Machine Model
    }
};

window.supabaseClient = supabaseInstance;
window.GAME_CONFIG = CONFIG;
