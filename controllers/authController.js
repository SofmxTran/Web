const bcrypt = require('bcrypt');
const { get, run } = require('../db');

const authController = {
  showLogin(req, res) {
    res.render('auth/login');
  },

  showRegister(req, res) {
    res.render('auth/register');
  },

  async register(req, res) {
    const { email, password, full_name } = req.body;
    if (!email || !password || !full_name) {
      req.session.error = 'All fields are required';
      return res.redirect('/register');
    }

    const existing = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      req.session.error = 'Email already registered';
      return res.redirect('/register');
    }

    const hashed = await bcrypt.hash(password, 10);
    await run('INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)', [email, hashed, full_name]);
    req.session.success = 'Registration successful. Please log in!';
    res.redirect('/login');
  },

  async login(req, res) {
    const { email, password } = req.body;
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      req.session.error = 'Invalid credentials';
      return res.redirect('/login');
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      req.session.error = 'Invalid credentials';
      return res.redirect('/login');
    }

    req.session.user = { id: user.id, email: user.email, full_name: user.full_name };
    res.redirect('/dashboard');
  },

  logout(req, res) {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  },
};

module.exports = authController;
