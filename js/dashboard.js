/* ═══════════════════════════════════════════════
   DASHBOARD APP — Vue 3  (login-protected, light)
═══════════════════════════════════════════════ */

const STORAGE_KEY  = 'portfolio-data-v2';
const AUTH_KEY     = 'portfolio-auth-v1';
const CREDS_KEY    = 'portfolio-creds-v1';

/* ── default credentials (hashed via simple obfuscation)
   In production use a real backend / bcrypt.
   We store a SHA-256-like checksum via SubtleCrypto.          */
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'portfolio2024';

const DEFAULT_DATA = {
  name:'', firstname:'', tagline:'', about:'',
  status:'Available for work', years:'5+', photo:'',
  projects:'20+', clients:'15+', skills:[],
  linkedin:'', upwork:'', github:'', website:'',
  email:'', phone:'', location:'',
  services:[
    {icon:'fas fa-code',       title:'Web Development', desc:'Building fast, responsive web applications using modern JavaScript frameworks.'},
    {icon:'fas fa-palette',    title:'UI/UX Design',    desc:'Crafting intuitive interfaces and visually compelling user experiences.'},
    {icon:'fas fa-mobile-alt', title:'Mobile Apps',     desc:'Cross-platform mobile development for iOS and Android.'},
    {icon:'fas fa-chart-line', title:'Consulting',      desc:'Strategic guidance on digital products and technology decisions.'},
  ],
  works:[
    {tag:'Web App',   title:'Project Alpha', desc:'A SaaS platform for team collaboration.',    link:'#', image:''},
    {tag:'Mobile',    title:'Project Beta',  desc:'A mobile app for health tracking.',           link:'#', image:''},
    {tag:'Dashboard', title:'Project Gamma', desc:'Analytics dashboard for e-commerce.',         link:'#', image:''},
  ],
  testimonials:[],
  customLinks:[],
};

const TABS = [
  {id:'profile',      label:'Profile',      icon:'fas fa-user',               desc:'Your name, bio, photo and tagline'},
  {id:'stats',        label:'Stats',        icon:'fas fa-chart-bar',          desc:'Projects, clients and experience numbers'},
  {id:'services',     label:'Services',     icon:'fas fa-concierge-bell',     desc:'Services you offer to clients'},
  {id:'works',        label:'Works',        icon:'fas fa-briefcase',          desc:'Your portfolio projects'},
  {id:'links',        label:'Links',        icon:'fas fa-link',               desc:'LinkedIn, Upwork, GitHub and more'},
  {id:'contact',      label:'Contact',      icon:'fas fa-envelope',           desc:'Your contact information'},
  {id:'testimonials', label:'Reviews',      icon:'fas fa-star',               desc:'Client testimonials and reviews'},
  {id:'security',     label:'Security',     icon:'fas fa-shield-halved',      desc:'Change login credentials'},
];

/* ── tiny hash helper (browser SubtleCrypto) ── */
async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

const { createApp } = Vue;

createApp({
  data() {
    return {
      /* auth */
      authenticated: false,
      loginForm: { username: '', password: '' },
      loginError: '',
      loginLoading: false,
      showPassword: false,
      showChangePw: false,
      pwForm: { current:'', newPw:'', confirm:'' },
      pwError: '',

      /* security tab */
      secForm: { username:'', current:'', newPw:'', confirm:'' },
      secError: '',

      /* data */
      tabs: TABS,
      activeTab: 'profile',
      data: { ...DEFAULT_DATA },
      skillsInput: '',
      sidebarCollapsed: false,
      toastVisible: false,
      toastMsg: '',
      _toastTimer: null,
      currentYear: new Date().getFullYear(),
    };
  },

  computed: {
    currentTab() {
      return this.tabs.find(t => t.id === this.activeTab) || this.tabs[0];
    },
  },

  methods: {
    /* ─── CREDENTIAL HELPERS ─── */
    async getStoredCreds() {
      try {
        const raw = localStorage.getItem(CREDS_KEY);
        if (raw) return JSON.parse(raw);
      } catch(e) {}
      /* first boot — store defaults */
      const hashed = await sha256(DEFAULT_PASS);
      const creds = { username: DEFAULT_USER, passHash: hashed };
      localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
      return creds;
    },

    async saveCreds(username, password) {
      const passHash = await sha256(password);
      localStorage.setItem(CREDS_KEY, JSON.stringify({ username, passHash }));
    },

    /* ─── LOGIN ─── */
    async doLogin() {
      this.loginError = '';
      if (!this.loginForm.username || !this.loginForm.password) {
        this.loginError = 'Please enter both username and password.'; return;
      }
      this.loginLoading = true;
      await new Promise(r => setTimeout(r, 600)); // friendly delay

      const creds  = await this.getStoredCreds();
      const hashed = await sha256(this.loginForm.password);

      if (
        this.loginForm.username.trim() === creds.username &&
        hashed === creds.passHash
      ) {
        /* mark session */
        sessionStorage.setItem(AUTH_KEY, '1');
        this.authenticated = true;
        this.loginLoading  = false;
        await this.$nextTick();
        this.loadData();
        if (window.innerWidth < 900) this.sidebarCollapsed = true;
      } else {
        this.loginLoading = false;
        this.loginError   = 'Incorrect username or password. Please try again.';
        this.loginForm.password = '';
      }
    },

    doLogout() {
      sessionStorage.removeItem(AUTH_KEY);
      this.authenticated = false;
      this.loginForm = { username:'', password:'' };
    },

    /* ─── CHANGE PASSWORD (from login screen) ─── */
    async doChangePw() {
      this.pwError = '';
      const creds  = await this.getStoredCreds();
      const hashed = await sha256(this.pwForm.current);
      if (hashed !== creds.passHash) { this.pwError = 'Current password is incorrect.'; return; }
      if (this.pwForm.newPw.length < 6) { this.pwError = 'New password must be at least 6 characters.'; return; }
      if (this.pwForm.newPw !== this.pwForm.confirm) { this.pwError = 'Passwords do not match.'; return; }
      await this.saveCreds(creds.username, this.pwForm.newPw);
      this.showChangePw = false;
      this.pwForm = { current:'', newPw:'', confirm:'' };
      this.showToast('Password updated! Please sign in.');
    },

    /* ─── CHANGE CREDENTIALS (security tab) ─── */
    async saveCredentials() {
      this.secError = '';
      const creds  = await this.getStoredCreds();
      const hashed = await sha256(this.secForm.current);
      if (hashed !== creds.passHash) { this.secError = 'Current password is incorrect.'; return; }
      if (!this.secForm.username.trim()) { this.secError = 'Username cannot be empty.'; return; }

      let newPass = this.secForm.current; // keep same if blank
      if (this.secForm.newPw) {
        if (this.secForm.newPw.length < 6) { this.secError = 'New password must be at least 6 characters.'; return; }
        if (this.secForm.newPw !== this.secForm.confirm) { this.secError = 'New passwords do not match.'; return; }
        newPass = this.secForm.newPw;
      }
      await this.saveCreds(this.secForm.username.trim(), newPass);
      this.showToast('Credentials updated — please sign in again.');
      setTimeout(() => this.doLogout(), 1800);
    },

    /* ─── DATA ─── */
    loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) this.data = { ...DEFAULT_DATA, ...JSON.parse(raw) };
      } catch(e) {}
      this.skillsInput = (this.data.skills || []).join(', ');
      /* pre-fill security form username */
      this.getStoredCreds().then(c => { this.secForm.username = c.username; });
    },

    savePortfolioData() {
      this.data.skills = this.skillsInput.split(',').map(s=>s.trim()).filter(Boolean);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    },

    saveSection(section) {
      this.savePortfolioData();
      this.showToast(section.charAt(0).toUpperCase() + section.slice(1) + ' saved successfully!');
    },

    /* ─── TOAST ─── */
    showToast(msg) {
      this.toastMsg = msg;
      this.toastVisible = true;
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => { this.toastVisible = false; }, 3200);
    },
  },

  async mounted() {
    /* restore session if still active */
    if (sessionStorage.getItem(AUTH_KEY) === '1') {
      this.authenticated = true;
      await this.$nextTick();
      this.loadData();
    }
    if (window.innerWidth < 900) this.sidebarCollapsed = true;
  },
}).mount('#dash-app');
