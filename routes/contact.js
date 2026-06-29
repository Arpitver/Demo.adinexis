// routes/contact.js
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { notifyFoundersOfLead, getAllFounderLinks } = require('../utils/whatsapp');

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

function isValidEmail(email) {
  if (!email) return true; // email optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// POST /api/contact — main lead capture endpoint
router.post('/contact', async (req, res) => {
  try {
    const { name, phone, email, company, service, message } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    }
    if (!phone || !isValidPhone(phone)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }

    const leadId = db.insertLead({
      name: name.trim(),
      phone: phone.trim(),
      email: (email || '').trim(),
      company: (company || '').trim(),
      service: (service || '').trim(),
      message: (message || '').trim(),
      source: 'website_contact_form',
    });

    // Fire-and-forget: if Cloud API creds exist later, founders get pinged instantly.
    // If not configured yet, this silently no-ops — the lead is safely in the DB either way.
    notifyFoundersOfLead({ name, phone, service, message }).catch(() => {});

    return res.json({
      ok: true,
      leadId,
      message: "Thanks — that's in. We'll reach out within a day. You can also message us directly on WhatsApp right now using the buttons below.",
      whatsapp: getAllFounderLinks(service),
    });
  } catch (err) {
    console.error('[contact] error:', err);
    return res.status(500).json({ ok: false, error: 'Something went wrong on our end. Please try WhatsApp instead — links below.' });
  }
});

// POST /api/roi — stores ROI calculator submissions (anonymous, for demand signal)
router.post('/roi', (req, res) => {
  try {
    const { hoursPerWeek, hourlyCost, taskDescription } = req.body;
    db.insertRoiSubmission({
      hoursPerWeek: Number(hoursPerWeek) || 0,
      hourlyCost: Number(hourlyCost) || 0,
      taskDescription: taskDescription || '',
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false });
  }
});

module.exports = router;
