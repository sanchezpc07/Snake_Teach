// js/auth.js
class AuthManager {
    constructor() {
        this.user = null;
        this.init();
    }

    async init() {
        // Setup UI Listeners
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('logoutBtn').addEventListener('submit', () => this.handleLogout()); // Fix wrong listener
        
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // Setup Tabs
        document.querySelectorAll('.tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.auth-form').forEach(f => {
                    f.classList.remove('active');
                    f.classList.add('hidden');
                });
                
                e.target.classList.add('active');
                const targetId = e.target.getAttribute('data-target');
                const form = document.getElementById(targetId);
                form.classList.remove('hidden');
                form.classList.add('active');
                this.showMessage("");
            });
        });

        // Check Session
        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (session) {
            this.user = session.user;
            this.onAuthStateChange(true);
        } else {
            this.onAuthStateChange(false);
        }

        // Setup Auth Listener
        window.supabaseClient.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
                this.user = session.user;
                this.onAuthStateChange(true);
            } else if (event === 'SIGNED_OUT') {
                this.user = null;
                this.onAuthStateChange(false);
            }
        });
    }

    showMessage(msg, isError = false) {
        const el = document.getElementById('authMessage');
        el.textContent = msg;
        el.style.color = isError ? 'var(--danger)' : 'var(--primary)';
        setTimeout(() => el.textContent = "", 5000);
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        this.showMessage("Iniciando sesión...");
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email, password
        });

        if (error) {
            this.showMessage(error.message, true);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;

        this.showMessage("Registrando...");
        const { data, error } = await window.supabaseClient.auth.signUp({
            email, password
        });

        if (error) {
            this.showMessage(error.message, true);
        } else {
            this.showMessage("Registro exitoso. Revisa tu email si requiere confirmación. O ingresa ahora.");
        }
    }

    async handleLogout() {
        await window.supabaseClient.auth.signOut();
    }

    onAuthStateChange(isLoggedIn) {
        if (window.MainApp) {
            window.MainApp.switchView(isLoggedIn ? 'menuView' : 'authView');
        }

        if (isLoggedIn) {
            document.getElementById('userProfile').classList.remove('hidden');
            document.getElementById('userEmailTxt').textContent = this.user.email;
            this.loadLeaderboards();
        } else {
            document.getElementById('userProfile').classList.add('hidden');
        }
    }

    async saveScore(score) {
        if (!this.user || score <= 0) return;
        
        const { error } = await window.supabaseClient
            .from('scores')
            .insert([{ user_id: this.user.id, score: score }]);
        
        if (error) {
            console.error("Error saving score:", error);
        } else {
            this.loadLeaderboards(); // refresh
        }
    }

    async loadLeaderboards() {
        if(!this.user) return;
        
        // Load Global
        let { data: globalData, error: gErr } = await window.supabaseClient.rpc('get_leaderboard', { limit_count: 10 });
        const globalList = document.getElementById('leaderboardList');
        
        if (!gErr && globalData) {
            globalList.innerHTML = globalData.map((s, i) => `
                <li>
                    <span><strong style="color:var(--primary)">#${i+1}</strong> ${s.email.split('@')[0]}</span>
                    <strong>${s.score} pts</strong>
                </li>
            `).join('') || '<li>Sin registros. ¡Sé el primero!</li>';
        } else {
            globalList.innerHTML = '<li>Error cargando rankings.</li>';
        }

        // Load Personal
        let { data: personalData, error: pErr } = await window.supabaseClient
            .from('scores')
            .select('score, created_at')
            .eq('user_id', this.user.id)
            .order('score', { ascending: false })
            .limit(10);
            
        const historyList = document.getElementById('historyList');
        if (!pErr && personalData) {
            historyList.innerHTML = personalData.map(s => `
                <li>
                    <span>${new Date(s.created_at).toLocaleDateString()}</span>
                    <strong>${s.score} pts</strong>
                </li>
            `).join('') || '<li>No has jugado aún.</li>';
        } else {
            historyList.innerHTML = '<li>Error cargando tu historia.</li>';
        }
    }
}

window.AuthApp = new AuthManager();
