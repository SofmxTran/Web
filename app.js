const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const multer = require('multer');

const { init } = require('./db');
const authRoutes = require('./routes/auth');
const domainRoutes = require('./routes/domains');
const resourceRoutes = require('./routes/resources');
const dashboardRoutes = require('./routes/dashboard');
const { ensureAuth } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure required folders exist
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Initialize DB
init();

// Session configuration (memory store for simplicity)
app.use(
  session({
    secret: 'resource-secret',
    resave: false,
    saveUninitialized: false,
  })
);

// Simple flash messaging using session
app.use((req, res, next) => {
  res.locals.success = req.session.success || null;
  res.locals.error = req.session.error || null;
  delete req.session.success;
  delete req.session.error;
  next();
});

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Make user available to templates
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

// Routes
app.use('/', authRoutes);
app.use('/dashboard', ensureAuth, dashboardRoutes);
app.use('/domains', ensureAuth, domainRoutes);
app.use('/resources', ensureAuth, resourceRoutes);

// Home redirects
app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('home');
});

app.use((req, res) => {
  res.status(404).render('404');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
