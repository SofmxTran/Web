// Simple middleware to restrict routes to authenticated users
function ensureAuth(req, res, next) {
  if (!req.session.user) {
    req.session.error = 'Please log in to continue';
    return res.redirect('/login');
  }
  next();
}

module.exports = { ensureAuth };
