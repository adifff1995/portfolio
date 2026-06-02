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

const MARQUEE_ITEMS = [
  { icon: 'fas fa-star', label: 'Vue.js' }, { icon: 'fas fa-star', label: 'React' },
  { icon: 'fas fa-star', label: 'Node.js' }, { icon: 'fas fa-star', label: 'TypeScript' },
  { icon: 'fas fa-star', label: 'Figma' }, { icon: 'fas fa-star', label: 'TailwindCSS' },
  { icon: 'fas fa-star', label: 'PostgreSQL' }, { icon: 'fas fa-star', label: 'Docker' },
  { icon: 'fas fa-star', label: 'AWS' }, { icon: 'fas fa-star', label: 'GraphQL' },
  { icon: 'fas fa-star', label: 'Python' }, { icon: 'fas fa-star', label: 'Nuxt.js' },
];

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
      currentYear: new Date().getFullYear(),
      defaultServices:     DEFAULT_DATA.services,
      defaultWorks:        DEFAULT_DATA.works,
      defaultTestimonials: DEFAULT_TESTIMONIALS,
    };
  },

  computed: {
    initials() {
      const nm = this.data.name || this.data.firstname || 'YN';
      const parts = nm.trim().split(/\s+/);
      return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    },
    statCards() {
      const parse = v => parseInt((v || '').replace(/\D/g, '')) || 0;
      return [
        { icon: 'fas fa-briefcase', value: this.data.projects || '20+', rawVal: parse(this.data.projects) || 20, label: 'Projects Completed' },
        { icon: 'fas fa-users',     value: this.data.clients  || '15+', rawVal: parse(this.data.clients)  || 15, label: 'Happy Clients' },
        { icon: 'fas fa-calendar',  value: this.data.years    || '5+',  rawVal: parse(this.data.years)    || 5,  label: 'Years Experience' },
      ];
    },
  },

  methods: {
    loadData() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) this.data = { ...DEFAULT_DATA, ...JSON.parse(raw) };
      } catch(e) {}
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
      // Connect to Formspree: replace fetch URL with your endpoint
      // fetch('https://formspree.io/f/YOUR_ID', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(this.form) })
      this.formSent = true;
      this.form = { name:'', email:'', subject:'', message:'' };
      setTimeout(() => { this.formSent = false; }, 5000);
    },

    buildMarquee() {
      const track = document.getElementById('marquee-track');
      if (!track) return;
      // Use skills from data if available
      const items = (this.data.skills && this.data.skills.length)
        ? this.data.skills.map(s => ({ icon: 'fas fa-diamond', label: s }))
        : MARQUEE_ITEMS;
      // Duplicate for seamless infinite scroll
      const doubled = [...items, ...items, ...items];
      track.innerHTML = doubled.map(it =>
        `<div class="marquee-item"><i class="${it.icon}"></i> <strong>${it.label}</strong></div>`
      ).join('');
    },

    updatePageMeta() {
      const name = this.data.name || 'Portfolio';
      document.title = name + ' · Portfolio';
      const m = document.getElementById('meta-desc');
      if (m) m.content = this.data.tagline || 'Professional Portfolio';
    },
  },

  async mounted() {
    this.loadData();
    this.updatePageMeta();

    window.addEventListener('scroll', this.onScroll, { passive: true });

    // Simulate loading screen
    await new Promise(r => setTimeout(r, 1100));
    this.loading = false;

    // Wait for Vue to finish rendering
    await this.$nextTick();

    // Build marquee
    this.buildMarquee();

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
  },
}).mount('#app');
