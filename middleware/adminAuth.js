// middleware/adminAuth.js
// Minimal HTTP Basic Auth gate for the /admin leads dashboard.
// Set ADMIN_PASSWORD in .env before deploying. Username can be anything.
module.exports = function adminAuth(req, res, next) {
  const password = process.env.ADMIN_PASSWORD || 'changeme123';
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Adinexis Admin"');
    return res.status(401).send('Authentication required.');
  }

  const decoded = Buffer.from(header.split(' ')[1], 'base64').toString();
  const [, suppliedPassword] = decoded.split(':');

  if (suppliedPassword !== password) {
    res.set('WWW-Authenticate', 'Basic realm="Adinexis Admin"');
    return res.status(401).send('Incorrect password.');
  }

  next();
};
