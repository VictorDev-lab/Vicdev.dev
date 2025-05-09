// middleware/auth.js
function adminAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Henter token etter "Bearer"
  
    if (token === 'admin123') {
      next(); // Godkjent
    } else {
      res.status(403).json({ error: 'Access denied. Admins only.' });
    }
  }
  
  module.exports = adminAuth;
  