/* ═══════════════════════════════════════════════
   PORTFOLIO APP — Vue 3 (CDN, Options API) v2
═══════════════════════════════════════════════ */

const STORAGE_KEY = 'portfolio-data-v2';

const DEFAULT_DATA = {
  name: '', firstname: '', tagline: '', about: '',
  status: 'Available for work', years: '5+', photo: '',
  projects: '20+', clients: '15+', skills: [],
  linkedin: '', upwork: '', github: '', website: '',
  email: '', phone: '', location: '',
  services: [
    { icon: 'fas fa-code',        title: 'Web Development',   desc: 'Building fast, responsive, and accessible web applications using modern JavaScript frameworks and best practices.' },
    { icon: 'fas fa-palette',     title: 'UI/UX Design',      desc: 'Crafting intuitive user experiences and visually compelling interfaces that convert visitors into customers.' },
    { icon: 'fas fa-mobile-alt',  title: 'Mobile Apps',       desc: 'Cross-platform mobile development for iOS and Android, delivering native-like performance and experience.' },
    { icon: 'fas fa-chart-line',  title: 'Consulting',        desc: 'Strategic guidance on digital products, tech stacks, and growth — from MVP to scale.' },
  ],
  works: [
    { tag: 'Web App',   title: 'Project Alpha',  desc: 'A SaaS platform for team collaboration with real-time features.',    link: '#', image: '' },
    { tag: 'Mobile',    title: 'Project Beta',   desc: 'A cross-platform mobile app for health tracking and analytics.',      link: '#', image: '' },
    { tag: 'Dashboard', title: 'Project Gamma',  desc: 'An analytics dashboard for e-commerce insights and reporting.',       link: '#', image: '' },
    { tag: 'Branding',  title: 'Project Delta',  desc: 'Full brand identity and digital presence for a tech startup.',        link: '#', image: '' },
  ],
  testimonials: [],
  customLinks: [],
};

const DEFAULT_TESTIMONIALS = [
  { name: 'Sarah Mitchell', role: 'CEO, Startup Studio', text: 'Absolutely exceptional work. Delivered the project ahead of schedule with outstanding attention to detail and communication throughout.' },
  { name: 'James O\'Brien',  role: 'Product Manager, TechCorp', text: 'One of the most talented developers I\'ve worked with. Their ability to translate complex requirements into elegant solutions is remarkable.' },
  { name: 'Lina Hoffman',   role: 'Founder, DesignLab', text: 'Creative, professional, and reliable. Our product received incredible feedback from users — a huge part of that is thanks to this collaboration.' },
];

const MARQUEE_ITEMS = ['Kotlin', 'Android', 'Jetpack Compose', 'Flutter', 'Dart', 'Java', 'Firebase', 'Git'];

// Phone screens shown in the hero when the data has none
const DEFAULT_HERO_SCREENS = [
  { title: 'Matnookh', image: 'assets/screens/matnookh.jpg' },
  { title: 'Check it by MAS!', image: 'assets/screens/check-it.jpg' },
  { title: 'Now', image: 'assets/screens/now.jpg' },
  { title: 'Peace Booster', image: 'assets/screens/peace-booster.jpg' },
  { title: 'Tawerni', image: 'assets/screens/tawerni.jpg' },
];

// Logo for a skill name (Devicon brand logos, Font Awesome for the rest)
const TECH_ICONS = {
  'kotlin': 'devicon-kotlin-plain colored', 'android': 'devicon-android-plain colored',
  'jetpack compose': 'devicon-jetpackcompose-plain colored', 'compose': 'devicon-jetpackcompose-plain colored',
  'flutter': 'devicon-flutter-plain colored', 'dart': 'devicon-dart-plain colored',
  'java': 'devicon-java-plain colored', 'c#': 'devicon-csharp-plain colored', 'swift': 'devicon-swift-plain colored',
  'firebase': 'devicon-firebase-plain colored', 'git': 'devicon-git-plain colored', 'figma': 'devicon-figma-plain colored',
  'room database': 'devicon-sqlite-plain colored', 'sqlite': 'devicon-sqlite-plain colored',
  'mvvm': 'fas fa-layer-group', 'clean architecture': 'fas fa-layer-group',
  'mobile development': 'fas fa-mobile-screen', 'ai': 'fas fa-wand-magic-sparkles',
};
const techIconFor = name => TECH_ICONS[String(name || '').trim().toLowerCase()] || 'fas fa-code';

const { createApp } = Vue;

createApp({
  data() {
    return {
      loading: true,
      data: { ...DEFAULT_DATA },
      scrolled: false,
      mobileMenu: false,
      form: { name: '', email: '', subject: '', message: '' },
      formSent: false,
      brokenImages: {},   // project images that failed to load → show placeholder
      photoBroken: false,
      screenIndex: 0,     // hero phone: which screen is showing
      theme: document.documentElement.getAttribute('data-theme') || 'light',
      lang: window.LANG || 'en',          // 'ar' on /ar (js/i18n.js)
      currentYear: new Date().getFullYear(),
      defaultServices:     DEFAULT_DATA.services,
      defaultWorks:        DEFAULT_DATA.works,
      defaultTestimonials: DEFAULT_TESTIMONIALS,
    };
  },

  computed: {
    // Name shown on the page (Arabic name on /ar when it is filled in)
    displayName() { return this.L(this.data, 'name') || 'Your Name'; },
    initials() {
      const nm = this.data.name || this.data.firstname || 'YN';
      const parts = nm.trim().split(/\s+/);
      return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    },
    statCards() {
      const parse = v => parseInt(String(v || '').replace(/\D/g, '')) || 0;
      return [
        { icon: 'fas fa-briefcase', value: this.data.projects, rawVal: parse(this.data.projects), label: 'Projects Completed', short: 'Projects' },
        { icon: 'fas fa-users',     value: this.data.clients,  rawVal: parse(this.data.clients),  label: 'Happy Clients',      short: 'Clients' },
        { icon: 'fas fa-calendar',  value: this.data.years,    rawVal: parse(this.data.years),    label: 'Years Experience',   short: 'Years' },
      ].filter(c => c.value);  // hide empty stats instead of showing fake numbers
    },
    // Hero numbers; empty ones are left out
    heroStats() {
      const d = this.data;
      const plus = v => String(v || '').trim().replace(/^\+(.*)$/, '$1+');
      return [
        d.years && { value: plus(d.years), label: this.t('statYears') },
        d.works && d.works.length && { value: d.works.length, label: this.t('statApps') },
        d.projects && { value: plus(d.projects), label: this.t('statProjects') },
        d.rating && { value: String(d.rating).replace(/\s+/g, ''),
                      label: this.lang === 'ar' ? this.t('statRating') + (d.ratingSource ? ' ' + d.ratingSource : '')
                                                : (d.ratingSource ? d.ratingSource + ' ' : '') + this.t('statRating') },
      ].filter(Boolean);
    },
    // Screens that rotate inside the hero phone
    heroScreens() {
      const list = (this.data.heroScreens || []).filter(s => s && s.image);
      return list.length ? list : DEFAULT_HERO_SCREENS;
    },
    // Works to show (falls back to the demo list only when there is no data)
    worksList() {
      return (this.data.works && this.data.works.length) ? this.data.works : this.defaultWorks;
    },
    // Online profiles, shown in Contact and in the footer
    profileLinks() {
      const d = this.data;
      return [
        d.linkedin && { label: 'LinkedIn', url: d.linkedin, icon: 'fab fa-linkedin' },
        d.upwork   && { label: 'Upwork',   url: d.upwork,   icon: 'fab fa-upwork' },
        d.github   && { label: 'GitHub',   url: d.github,   icon: 'fab fa-github' },
        d.website  && { label: 'Website',  url: d.website,  icon: 'fas fa-globe' },
        ...(d.customLinks || []).filter(l => l && l.url).map(l => ({ label: this.L(l, 'label') || l.url, url: l.url, icon: 'fas fa-link' })),
      ].filter(Boolean);
    },
    // Reviews: several quotes from the same client share one card
    reviewsList() {
      const src = (this.data.testimonials && this.data.testimonials.length) ? this.data.testimonials : this.defaultTestimonials;
      const byName = new Map();
      src.filter(t => t && t.text).forEach(t => {
        const key = (t.name || '').trim().toLowerCase() || Symbol();
        if (!byName.has(key)) byName.set(key, { name: t.name, role: t.role, texts: [] });
        byName.get(key).texts.push(t.text);
      });
      return [...byName.values()];
    },
    // Pricing shows only when switched on in the dashboard and packages exist
    showPricing() {
      return this.data.showPricing !== false && !!(this.data.packages && this.data.packages.length);
    },
    // Contact link for a package: WhatsApp with the package named, else email
    packageLink() {
      return (p) => {
        const who = this.firstName;
        const msg = this.t('waHi') + (who ? ' ' + who : '') + this.t('pkgMsg', { p: this.L(p, 'name') });
        const num = String(this.data.phone || '').replace(/\D/g, '');
        if (num) return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
        if (this.data.email) return 'mailto:' + this.data.email + '?subject=' + encodeURIComponent(this.L(p, 'name')) + '&body=' + encodeURIComponent(msg);
        return '#contact';
      };
    },
    // First name for greetings, in the page's language
    firstName() {
      if (this.lang === 'ar' && this.data.nameAr) return this.data.nameAr.trim().split(/\s+/)[0];
      return this.data.firstname || (this.data.name || '').split(' ')[0];
    },
    // WhatsApp chat link with a short prefilled greeting
    waLink() {
      const num = String(this.data.phone || '').replace(/\D/g, '');
      if (!num) return '';
      const who = this.firstName;
      const msg = this.t('waHi') + (who ? ' ' + who : '') + this.t('waMsg');
      return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
    },
  },

  methods: {
    // Fixed page text: t('nav.works'), t('yearsShipping', { n: '6+' })
    t(key, vars) {
      const pick = dict => key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
      let v = pick(window.I18N[this.lang]);
      if (v == null) v = pick(window.I18N.en);
      if (v == null) return key;
      if (vars && typeof v === 'string') v = v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
      return v;
    },
    // Text from the data: on /ar use the Arabic field (fieldAr) when it is filled in
    L(obj, field) {
      if (!obj) return '';
      if (this.lang === 'ar') {
        const ar = obj[field + 'Ar'];
        if (Array.isArray(ar) ? ar.filter(Boolean).length : (ar && String(ar).trim())) return ar;
      }
      return obj[field];
    },
    async loadData() {
      // 1) Published data file (what every visitor sees)
      try {
        const res = await fetch('data/portfolio.json', { cache: 'no-cache' });
        if (res.ok) this.data = { ...DEFAULT_DATA, ...(await res.json()) };
      } catch(e) {}
      // 2) Unpublished dashboard edits: only with ?preview in the URL
      if (new URLSearchParams(location.search).has('preview')) try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) this.data = { ...this.data, ...JSON.parse(raw) };
      } catch(e) {}
      window.portfolioRoles = (this.L(this.data, 'roles') || []).filter(Boolean);
    },

    // Store buttons for a work: Google Play and/or App Store (both optional).
    // An old single "link" still works: it is sorted by where it points.
    storeLinks(w) {
      const old = (w.link || '').trim();
      const play = (w.play || '').trim() || (old.includes('play.google.com') ? old : '');
      const ios  = (w.appStore || '').trim() || (old.includes('apps.apple.com') ? old : '');
      const web  = old && old !== '#' && old !== play && old !== ios ? old : '';
      const out = [];
      if (play) out.push({ href: play, icon: 'fab fa-google-play', label: 'Google Play' });
      if (ios)  out.push({ href: ios,  icon: 'fab fa-apple',       label: 'App Store' });
      if (web)  out.push({ href: web,  icon: 'fas fa-arrow-up-right-from-square', label: this.t('website') });
      return out;
    },
    // Platform tags for a work, from the store links it has
    platformsOf(w) {
      const l = this.storeLinks(w).map(x => x.label);
      return [
        l.includes('Google Play') && { label: 'Android', icon: 'fab fa-android' },
        l.includes('App Store')   && { label: 'iOS',     icon: 'fab fa-apple' },
      ].filter(Boolean);
    },
    techIcon(name) { return techIconFor(name); },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', this.theme);
      try { localStorage.setItem('theme', this.theme); } catch (e) {}
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', this.theme === 'dark' ? '#0a0f1c' : '#f8fafc');
    },
    showScreen(i) {
      this.screenIndex = i;
      clearInterval(this.screenTimer);
      this.startScreens();
    },
    startScreens() {
      if (this.heroScreens.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.screenTimer = setInterval(() => {
        this.screenIndex = (this.screenIndex + 1) % this.heroScreens.length;
      }, 2800);
    },
    primaryLink(w) {
      const l = this.storeLinks(w)[0];
      return l ? l.href : undefined;
    },

    scrollTo(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      this.mobileMenu = false;
    },

    onScroll() {
      this.scrolled = window.scrollY > 60;
    },

    submitForm() {
      // No form backend yet: open the visitor's mail app with the message filled in.
      // To receive messages directly, set "formEndpoint" (e.g. Formspree URL) in data/portfolio.json.
      if (this.data.formEndpoint) {
        fetch(this.data.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(this.form) });
      } else if (this.data.email) {
        const body = `${this.form.message}\n\n— ${this.form.name} (${this.form.email})`;
        window.location.href = `mailto:${this.data.email}?subject=${encodeURIComponent(this.form.subject || this.t('defaultSubject'))}&body=${encodeURIComponent(body)}`;
      }
      this.formSent = true;
      this.form = { name:'', email:'', subject:'', message:'' };
      setTimeout(() => { this.formSent = false; }, 5000);
    },

    buildMarquee() {
      const track = document.getElementById('marquee-track');
      if (!track) return;
      // Skills from the data, each with its logo
      const names = (this.data.skills && this.data.skills.length) ? this.data.skills : MARQUEE_ITEMS;
      const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const items = names.map(n => `<span class="tech"><i class="${techIconFor(n)}"></i>${esc(n)}</span>`).join('');
      // Three copies so the strip can loop without a gap
      track.innerHTML = items + items + items;
    },

    updatePageMeta() {
      const d = this.data;
      const role = (d.roles && d.roles[0]) || 'Portfolio';
      const roles = this.L(d, 'roles');
      const shownRole = (roles && roles[0]) || role;
      if (d.name) document.title = this.displayName + ' · ' + shownRole;
      // The static <meta description> in index.html is the SEO copy; keep it.

      // Keep the schema.org Person block in step with the published data
      const ld = document.getElementById('ld-person');
      if (!ld || !d.name) return;
      try {
        const person = JSON.parse(ld.textContent);
        person.name = d.name;
        person.jobTitle = role;
        if (d.photo) person.image = new URL(d.photo, location.href).href;
        if (d.skills && d.skills.length) person.knowsAbout = d.skills;
        const same = [d.linkedin, d.upwork, d.github, d.website].filter(Boolean);
        if (same.length) person.sameAs = same;
        ld.textContent = JSON.stringify(person);
      } catch (e) { /* keep the static block */ }
    },
  },

  async mounted() {
    await this.loadData();
    this.updatePageMeta();

    window.addEventListener('scroll', this.onScroll, { passive: true });

    // Hide the loader as soon as the data is in (no artificial delay)
    this.loading = false;

    // Wait for Vue to finish rendering
    await this.$nextTick();

    // Build the stack strip and start the hero phone
    this.buildMarquee();
    this.startScreens();

    // Init AOS
    if (typeof AOS !== 'undefined') {
      AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true, offset: 50 });
    }

    // Init all animations (particles, typed, tilt, magnetic, counters…)
    if (typeof window.initAnimations === 'function') {
      setTimeout(window.initAnimations, 80);
    }
  },

  beforeUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    clearInterval(this.screenTimer);
  },
}).mount('#app');
