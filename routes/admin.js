// routes/admin.js
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const adminAuth = require('../middleware/adminAuth');

router.use(adminAuth);

router.get('/', (req, res) => {
  const leads = db.listLeads();
  res.render('admin', { leads, count: leads.length });
});

router.post('/leads/:id/status', (req, res) => {
  db.updateLeadStatus(req.params.id, req.body.status);
  res.redirect('/admin');
});

module.exports = router;
