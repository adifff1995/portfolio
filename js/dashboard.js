/* ═══════════════════════════════════════════════
   DASHBOARD APP — Vue 3  (login-protected, light)
═══════════════════════════════════════════════ */

const STORAGE_KEY  = 'portfolio-data-v2';
const AUTH_KEY     = 'portfolio-auth-v1';
const CREDS_KEY    = 'portfolio-creds-v1';
const GH_KEY       = 'portfolio-github-v1';
const DATA_PATH    = 'data/portfolio.json';

/* Guess owner/repo from a GitHub Pages URL (user.github.io/repo) */
function guessRepo() {
  const host = location.hostname, m = host.match(/^([^.]+)\.github\.io$/);
  const seg = location.pathname.split('/').filter(Boolean)[0];
  return { owner: m ? m[1] : 'adifff1995', repo: (m && seg && !seg.endsWith('.html')) ? seg : 'portfolio' };
}

/* UTF-8 safe base64 (Arabic text, emoji, ★ …) */
const toB64   = str => btoa(unescape(encodeURIComponent(str)));
const fromB64 = b64 => decodeURIComponent(escape(atob(b64.replace(/\n/g, ''))));

/* ── default credentials (hashed via simple obfuscation)
   In production use a real backend / bcrypt.
   We store a SHA-256-like checksum via SubtleCrypto.          */
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'portfolio2024';

const DEFAULT_DATA = {
  name:'', firstname:'', tagline:'', about:'',
  status:'Available for work', years:'', photo:'',
  projects:'', clients:'', skills:[], roles:[],
  rating:'', ratingSource:'', formEndpoint:'',
  linkedin:'', upwork:'', github:'', website:'',
  email:'', phone:'', location:'',
  services:[
    {icon:'fas fa-code',       title:'Web Development', desc:'Building fast, responsive web applications using modern JavaScript frameworks.'},
    {icon:'fas fa-palette',    title:'UI/UX Design',    desc:'Crafting intuitive interfaces and visually compelling user experiences.'},
    {icon:'fas fa-mobile-alt', title:'Mobile Apps',     desc:'Cross-platform mobile development for iOS and Android.'},
    {icon:'fas fa-chart-line', title:'Consulting',      desc:'Strategic guidance on digital products and technology decisions.'},
  ],
  works:[
    {tag:'Web App',   title:'Project Alpha', desc:'A SaaS platform for team collaboration.',    play:'', appStore:'', image:''},
    {tag:'Mobile',    title:'Project Beta',  desc:'A mobile app for health tracking.',           play:'', appStore:'', image:''},
    {tag:'Dashboard', title:'Project Gamma', desc:'Analytics dashboard for e-commerce.',         play:'', appStore:'', image:''},
  ],
  testimonials:[],
  customLinks:[],
  packages:[], showPricing:true, heroScreens:[],
  process:[],
};

const TABS = [
  {id:'profile',      label:'Profile',      icon:'fas fa-user',               desc:'Your name, bio, photo and tagline'},
  {id:'stats',        label:'Stats',        icon:'fas fa-chart-bar',          desc:'Projects, clients and experience numbers'},
  {id:'services',     label:'Services',     icon:'fas fa-concierge-bell',     desc:'Services you offer to clients'},
  {id:'packages',     label:'Packages',     icon:'fas fa-tags',               desc:'Pricing packages shown on the site'},
  {id:'process',      label:'Process',      icon:'fas fa-route',              desc:'The steps of how you work'},
  {id:'works',        label:'Works',        icon:'fas fa-briefcase',          desc:'Your portfolio projects'},
  {id:'links',        label:'Links',        icon:'fas fa-link',               desc:'LinkedIn, Upwork, GitHub and more'},
  {id:'contact',      label:'Contact',      icon:'fas fa-envelope',           desc:'Your contact information'},
  {id:'testimonials', label:'Reviews',      icon:'fas fa-star',               desc:'Client testimonials and reviews'},
  {id:'publish',      label:'Publish',      icon:'fab fa-github',             desc:'Save changes straight to your live site via GitHub'},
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
      rolesInput: '',
      rolesArInput: '',

      /* GitHub publishing */
      gh: { owner:'', repo:'', branch:'main', token:'' },
      ghBusy: false,
      ghStatus: '',        // last result message shown in the Publish tab
      badImages: {},       // image URLs whose preview failed to load
      hasDraft: false,     // local changes not yet published
      sidebarCollapsed: false,
      toastVisible: false,
      toastMsg: '',
      toastError: false,
      _toastTimer: null,
      currentYear: new Date().getFullYear(),
    };
  },

  computed: {
    ghReady() { return !!(this.gh.owner && this.gh.repo && this.gh.branch && this.gh.token); },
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
    async loadData() {
      try { Object.assign(this.gh, JSON.parse(localStorage.getItem(GH_KEY) || '{}')); } catch(e) {}
      const g = guessRepo();
      if (!this.gh.owner) this.gh.owner = g.owner;
      if (!this.gh.repo)  this.gh.repo  = g.repo;

      let loaded = null;
      const draft = localStorage.getItem(STORAGE_KEY);
      if (draft) {
        try { loaded = JSON.parse(draft); this.hasDraft = true; } catch(e) {}
      }
      if (!loaded && this.ghReady) {
        try { loaded = (await this.ghGetFile()).json; } catch(e) {}
      }
      if (!loaded) {
        try {
          const r = await fetch(DATA_PATH, { cache: 'no-cache' });
          if (r.ok) loaded = await r.json();
        } catch(e) {}
      }
      if (loaded) this.data = { ...DEFAULT_DATA, ...loaded };
      /* older data kept one "link" per work: sort it into the Google Play / App Store fields */
      (this.data.works || []).forEach(w => {
        const l = (w.link || '').trim();
        if (l.includes('play.google.com') && !w.play)    { w.play = l; delete w.link; }
        else if (l.includes('apps.apple.com') && !w.appStore) { w.appStore = l; delete w.link; }
        else if (!l || l === '#') delete w.link;
      });
      this.skillsInput = (this.data.skills || []).join(', ');
      this.rolesInput  = (this.data.roles  || []).join(', ');
      this.rolesArInput = (this.data.rolesAr || []).join('، ');
      /* pre-fill security form username */
      this.getStoredCreds().then(c => { this.secForm.username = c.username; });
    },

    collectData() {
      const list = v => v.split(',').map(x => x.trim()).filter(Boolean);
      this.data.skills = list(this.skillsInput);
      this.data.roles  = list(this.rolesInput);
      this.data.rolesAr = this.rolesArInput.split(/[,،]/).map(x => x.trim()).filter(Boolean);
      (this.data.packages || []).forEach(p => { p.features = (p.features || []).map(f => f.trim()).filter(Boolean); });
      return this.data;
    },

    async saveSection(section) {
      const label = section.charAt(0).toUpperCase() + section.slice(1);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.collectData()));
      this.hasDraft = true;
      if (!this.ghReady) {
        this.showToast(label + ' saved locally — connect GitHub in Publish to go live.');
        return;
      }
      await this.publish('Update ' + section + ' via dashboard');
    },

    /* ─── GITHUB ─── */
    ghUrl() {
      return `https://api.github.com/repos/${encodeURIComponent(this.gh.owner)}/${encodeURIComponent(this.gh.repo)}/contents/${DATA_PATH}`;
    },
    ghHeaders() {
      return { 'Authorization': 'Bearer ' + this.gh.token.trim(), 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    },
    async ghError(res) {
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch(e) {}
      if (res.status === 401) return 'Token rejected (expired or wrong).';
      if (res.status === 403) return 'Token lacks permission — it needs "Contents: Read and write" on this repo.';
      if (res.status === 404) return 'Repo, branch or file not found — check owner / repo / branch (or the token cannot see this repo).';
      if (res.status === 409) return 'The file changed on GitHub meanwhile — try again.';
      return `GitHub error ${res.status}${msg ? ': ' + msg : ''}`;
    },
    async ghGetFile() {
      const res = await fetch(this.ghUrl() + '?ref=' + encodeURIComponent(this.gh.branch) + '&t=' + Date.now(), { headers: this.ghHeaders() });
      if (res.status === 404) return { sha: null, json: null };
      if (!res.ok) throw new Error(await this.ghError(res));
      const f = await res.json();
      return { sha: f.sha, json: JSON.parse(fromB64(f.content)) };
    },

    saveGhSettings() {
      localStorage.setItem(GH_KEY, JSON.stringify(this.gh));
    },

    async testGitHub() {
      this.saveGhSettings();
      this.ghBusy = true; this.ghStatus = '';
      try {
        const f = await this.ghGetFile();
        this.ghStatus = f.sha ? '✓ Connected — found ' + DATA_PATH + ' on branch "' + this.gh.branch + '".'
                              : '✓ Connected — ' + DATA_PATH + ' does not exist yet; it will be created on first publish.';
        this.showToast('GitHub connected');
      } catch(e) {
        this.ghStatus = '✗ ' + e.message;
        this.showToast(e.message, true);
      }
      this.ghBusy = false;
    },

    async publish(message) {
      if (!this.ghReady) { this.showToast('Fill in the GitHub settings first.', true); return; }
      this.saveGhSettings();
      this.ghBusy = true;
      try {
        const { sha } = await this.ghGetFile();
        const body = { message: message || 'Update portfolio via dashboard', branch: this.gh.branch,
                       content: toB64(JSON.stringify(this.collectData(), null, 2) + '\n') };
        if (sha) body.sha = sha;
        const res = await fetch(this.ghUrl(), { method: 'PUT', headers: this.ghHeaders(), body: JSON.stringify(body) });
        if (!res.ok) throw new Error(await this.ghError(res));
        localStorage.removeItem(STORAGE_KEY);   // published → no local draft left
        this.hasDraft = false;
        this.ghStatus = '✓ Published ' + new Date().toLocaleTimeString() + ' — live in about a minute.';
        this.showToast('Published! Your site updates in about a minute.');
      } catch(e) {
        this.ghStatus = '✗ ' + e.message;
        this.showToast('Saved locally, but publishing failed: ' + e.message, true);
      }
      this.ghBusy = false;
    },

    async discardDraft() {
      if (!confirm('Discard unpublished changes and reload the live data?')) return;
      localStorage.removeItem(STORAGE_KEY);
      this.hasDraft = false;
      this.data = { ...DEFAULT_DATA };
      await this.loadData();
      this.showToast('Reloaded the live data.');
    },

    forgetToken() {
      this.gh.token = '';
      this.saveGhSettings();
      this.ghStatus = '';
      this.showToast('Token removed from this browser.');
    },

    /* ─── TOAST ─── */
    showToast(msg, isError = false) {
      this.toastMsg = msg;
      this.toastError = isError;
      this.toastVisible = true;
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => { this.toastVisible = false; }, isError ? 7000 : 3200);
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
