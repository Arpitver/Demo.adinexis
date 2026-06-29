// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const db = require('./models/db');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const { getAllFounderLinks } = require('./utils/whatsapp');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({
  contentSecurityPolicy: false, // kept simple for this build; tighten before high-stakes production use
}));
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Rate limit the contact API to prevent spam/abuse
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { ok: false, error: 'Too many submissions. Please try again later or message us on WhatsApp.' },
});
app.use('/api/contact', contactLimiter);

// Make founder WhatsApp links available to every page view automatically
app.use((req, res, next) => {
  res.locals.waLinks = getAllFounderLinks();
  res.locals.path = req.path;
  next();
});

const PAGES = {
  '/': { view: 'index', title: 'Adinexis — AI Automation & Software Development' },
  '/services': { view: 'services', title: 'Services — Adinexis' },
  '/services/ai-automation': { view: 'service-ai-automation', title: 'AI Agents & Business Automation — Adinexis' },
  '/services/software-development': { view: 'service-software', title: 'Custom Software Development — Adinexis' },
  '/services/erp': { view: 'service-erp', title: 'ERP Implementation & Support — Adinexis' },
  '/services/consulting': { view: 'service-consulting', title: 'IT & Digital Consulting — Adinexis' },
  '/about': { view: 'about', title: 'About — Adinexis' },
  '/contact': { view: 'contact', title: 'Contact — Adinexis' },
};

Object.entries(PAGES).forEach(([route, cfg]) => {
  app.get(route, (req, res) => {
    res.render(cfg.view, { title: cfg.title });
  });
});

app.use('/api', contactRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found — Adinexis' });
});

db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Adinexis server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
