# Portfolio — Server-Ready Vue.js Portfolio

A dark, luxury-aesthetic portfolio and admin dashboard built with Vue 3 (CDN), AOS animations, and Font Awesome icons. No build step required — just upload and go.

---

## 📁 File Structure

```
portfolio/
├── index.html          ← Public portfolio landing page
├── dashboard.html      ← Admin dashboard (password-protect this!)
├── css/
│   ├── style.css       ← Portfolio styles
│   └── dashboard.css   ← Dashboard styles
├── js/
│   ├── app.js          ← Portfolio Vue app
│   └── dashboard.js    ← Dashboard Vue app
└── README.md
```

---

## 🚀 Deployment — Uploading to a Server

### Option 1: Traditional cPanel / FTP Hosting
1. Connect via FTP (FileZilla, Cyberduck, etc.) or use cPanel File Manager
2. Upload **all files** maintaining the folder structure to `public_html/` or a subdirectory
3. Visit `yourdomain.com/index.html` — done!

### Option 2: Netlify (Free, Recommended)
1. Go to [netlify.com](https://netlify.com) → "Add new site" → "Deploy manually"
2. Drag and drop the entire `portfolio/` folder
3. Your site is live instantly with a free `.netlify.app` URL
4. Add a custom domain in Site Settings → Domain Management

### Option 3: GitHub Pages (Free)
1. Push this folder to a GitHub repository
2. Go to repo Settings → Pages → Source: main branch, `/root`
3. Visit `yourusername.github.io/repo-name`

### Option 4: Vercel (Free)
```bash
npm install -g vercel
cd portfolio
vercel
```

### Option 5: VPS / Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/portfolio;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🔒 Protecting the Dashboard

The dashboard is at `/dashboard.html`. You should restrict access to it.

### Using .htaccess (Apache):
Create a file `dashboard/.htaccess`:
```
AuthType Basic
AuthName "Dashboard"
AuthUserFile /path/to/.htpasswd
Require valid-user
```
Create `.htpasswd` (use an online generator or `htpasswd` command).

### Using Netlify:
Add `_headers` file to your project root:
```
/dashboard.html
  X-Frame-Options: DENY
```
Use Netlify Identity for authentication.

### Quick approach: Rename dashboard.html
Rename `dashboard.html` to something hard to guess, e.g. `manage-qx7k2.html`.

---

## ✉️ Setting Up the Contact Form

The contact form is currently a static front-end form. To receive messages:

### Formspree (Easiest — Free tier available):
1. Go to [formspree.io](https://formspree.io) and create an account
2. Create a new form and copy your form ID (e.g. `xdoqpbkv`)
3. In `js/app.js`, find `submitForm()` and replace with:
```javascript
submitForm() {
  fetch('https://formspree.io/f/YOUR_FORM_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(this.form),
  }).then(() => {
    this.formSent = true;
    this.form = { name: '', email: '', subject: '', message: '' };
    setTimeout(() => { this.formSent = false; }, 5000);
  });
},
```

### EmailJS (No backend needed):
1. Sign up at [emailjs.com](https://emailjs.com)
2. Add the EmailJS SDK and call `emailjs.send()` in `submitForm()`

---

## 🎨 Customization

### Colors
Edit CSS variables at the top of `css/style.css`:
```css
:root {
  --accent: #c9a84c;   /* Gold accent color */
  --bg:     #0a0906;   /* Dark background */
}
```

### Fonts
Change in both `index.html` and `dashboard.html` `<head>` sections:
```html
<link href="https://fonts.googleapis.com/css2?family=YOUR+FONT&display=swap" rel="stylesheet"/>
```

### Adding Sections
1. Add HTML section in `index.html`
2. Style in `css/style.css`
3. Add data field in `js/app.js` `DEFAULT_DATA`
4. Add form field in `dashboard.html` + save logic in `js/dashboard.js`

---

## 📦 Dependencies (CDN — No Install Needed)

| Library | Version | Purpose |
|---------|---------|---------|
| Vue 3 | 3.4.21 | JavaScript framework |
| AOS | 2.3.4 | Scroll animations |
| Font Awesome | 6.5.0 | Icons |
| Google Fonts | — | Cormorant Garamond + Outfit |

---

## 💾 Data Storage

**Published data:** `data/portfolio.json` is what every visitor sees. Edit it (or export from the dashboard) and re-upload.
Optional fields: `roles` (typed hero subtitles), `rating` / `ratingSource` (hero rating card), `formEndpoint` (e.g. a Formspree URL; without it the contact form opens the visitor's mail app).

**Local preview:** dashboard edits are stored in the browser's `localStorage` under the key `portfolio-data-v2`. 

**To migrate data between browsers/devices:** Open the browser console on your dashboard and run:
```javascript
console.log(localStorage.getItem('portfolio-data-v2'));
```
Copy the output and in the new browser run:
```javascript
localStorage.setItem('portfolio-data-v2', 'PASTE_HERE');
```

---

## 📱 Browser Support

Chrome 80+, Firefox 75+, Safari 13+, Edge 80+

---

Made with Vue 3 + CSS Animations ✨
