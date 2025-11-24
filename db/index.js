const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbPath = path.join(dataDir, 'resource_manager.db');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function createTables() {
  await run('PRAGMA foreign_keys = ON');

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS domains (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      domain_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT CHECK(type IN ('FILE','LINK')) NOT NULL,
      file_path TEXT,
      url TEXT,
      purpose TEXT,
      is_favorite INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(domain_id) REFERENCES domains(id)
    )
  `);
}

async function seed() {
  const user = await get('SELECT * FROM users LIMIT 1');
  let userId;
  if (!user) {
    const hashed = bcrypt.hashSync('password123', 10);
    const result = await run(
      'INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)',
      ['demo@example.com', hashed, 'Demo User']
    );
    userId = result.id;
  } else {
    userId = user.id;
  }

  const domainsCount = await get('SELECT COUNT(*) as count FROM domains');
  if (domainsCount.count === 0) {
    const defaultDomains = [
      { name: 'Programming', description: 'Coding, software engineering, algorithms' },
      { name: 'Design', description: 'UI/UX, graphics, creative resources' },
      { name: 'Math', description: 'Math notes, lectures, and references' },
    ];

    for (const domain of defaultDomains) {
      await run('INSERT INTO domains (name, description) VALUES (?, ?)', [domain.name, domain.description]);
    }
  }

  const domainRows = await all('SELECT * FROM domains');
  const programming = domainRows.find((d) => d.name === 'Programming');
  const design = domainRows.find((d) => d.name === 'Design');

  const resourceCount = await get('SELECT COUNT(*) as count FROM resources');
  if (resourceCount.count === 0) {
    await run(
      `INSERT INTO resources (user_id, domain_id, title, description, type, url, purpose, is_favorite)
       VALUES (?, ?, ?, ?, 'LINK', ?, ?, 1)`,
      [
        userId,
        programming ? programming.id : null,
        'Node.js Express Crash Course',
        'Great starter tutorial video for Express basics',
        'https://www.youtube.com/watch?v=L72fhGm1tfE',
        'Study',
      ]
    );

    await run(
      `INSERT INTO resources (user_id, domain_id, title, description, type, url, purpose, is_favorite)
       VALUES (?, ?, ?, ?, 'LINK', ?, ?, 0)`,
      [
        userId,
        design ? design.id : null,
        'Design Inspiration Gallery',
        'Curated UI examples for quick inspiration',
        'https://dribbble.com/',
        'Reference',
      ]
    );
  }
}

async function init() {
  await createTables();
  await seed();
}

module.exports = { db, run, get, all, init, dbPath };
