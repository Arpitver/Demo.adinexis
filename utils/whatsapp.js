// utils/whatsapp.js
//
// WHATSAPP AUTOMATION — HOW THIS WORKS AND HOW TO UPGRADE IT
// ------------------------------------------------------------
// There are two tiers of "WhatsApp automation":
//
// TIER 1 (live right now, zero cost, zero approval wait — what this file does):
//   wa.me click-to-chat deep links. When a visitor clicks "Chat on WhatsApp",
//   it opens WhatsApp (mobile or web) with Arpit's or Jainam's number and a
//   pre-filled message already typed in, based on which service/page they were
//   on. This is genuinely automated lead routing — the visitor doesn't have to
//   type the number or write an intro message themselves — but the *founder*
//   still reads and replies manually inside WhatsApp.
//
// TIER 2 (true bot automation — requires a Meta WhatsApp Business Platform
//   account, which takes business verification + a few days' approval, and
//   has per-message costs after a free tier):
//   The Cloud API lets a server send/receive WhatsApp messages programmatically
//   — e.g. auto-reply instantly to every inbound message, or auto-notify the
//   founders the moment a website lead comes in. sendWhatsAppCloudAPI() below
//   is a ready-to-use stub: once Adinexis has a Meta developer app + phone
//   number ID + permanent access token, drop them into .env and this function
//   activates without touching any other file in the app.
//
// Recommendation per the Week 1 Action Plan: ship with Tier 1 today (it's
// real, it works, it costs nothing). Move to Tier 2 once there's a paying
// client and it's worth the setup time — exactly the "earn the next step"
// philosophy in your own plan.

const FOUNDERS = {
  arpit: { name: 'Arpit Verma', phone: '919026257523' }, // +91 90262 57523, Lucknow
  jainam: { name: 'Jainam Shah', phone: '919409832410' }, // +91 94098 32410
};

function buildWaLink(phone, message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
}

/**
 * Returns a wa.me link pre-filled with context, routed to whichever
 * founder is the better fit (defaults to Jainam for sales/lead conversations
 * per the Week 1 plan, Arpit for technical/website topics — but either
 * number can answer anything).
 */
function getWhatsAppLink({ founder = 'jainam', service = '', page = '' } = {}) {
  const person = FOUNDERS[founder] || FOUNDERS.jainam;
  let message = `Hi ${person.name.split(' ')[0]}, I came across Adinexis`;
  if (service) message += ` and I'm interested in your ${service} service`;
  if (page) message += ` (from the ${page} page)`;
  message += '. Could we talk?';
  return buildWaLink(person.phone, message);
}

function getAllFounderLinks(service = '') {
  return {
    jainam: getWhatsAppLink({ founder: 'jainam', service }),
    arpit: getWhatsAppLink({ founder: 'arpit', service }),
  };
}

/**
 * TIER 2 STUB — WhatsApp Cloud API send function.
 * Inactive until real credentials are supplied via environment variables.
 * Wired into routes/contact.js so that the moment credentials exist, every
 * new website lead automatically pings the founders on WhatsApp instantly —
 * no code changes needed elsewhere.
 */
async function sendWhatsAppCloudAPI(toPhone, text) {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.log('[whatsapp] Cloud API not configured yet — skipping auto-notify. ' +
      'Add WHATSAPP_CLOUD_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID to .env to enable.');
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'text',
        text: { body: text },
      }),
    });
    const json = await res.json();
    return { sent: res.ok, response: json };
  } catch (err) {
    console.error('[whatsapp] Cloud API send failed:', err.message);
    return { sent: false, reason: 'error', error: err.message };
  }
}

/**
 * Notifies both founders of a new lead. Uses Tier 2 if configured,
 * otherwise silently no-ops (Tier 1 links are still shown to the visitor
 * regardless, so the lead is never lost either way).
 */
async function notifyFoundersOfLead(lead) {
  const text = `New website lead: ${lead.name} (${lead.phone}) — interested in ${lead.service || 'general inquiry'}. "${(lead.message || '').slice(0, 120)}"`;
  await sendWhatsAppCloudAPI(FOUNDERS.jainam.phone, text);
  await sendWhatsAppCloudAPI(FOUNDERS.arpit.phone, text);
}

module.exports = {
  FOUNDERS,
  getWhatsAppLink,
  getAllFounderLinks,
  sendWhatsAppCloudAPI,
  notifyFoundersOfLead,
};
