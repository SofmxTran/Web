const path = require('path');
const fs = require('fs');
const { all, get, run } = require('../db');

const buildFilters = (query) => {
  const conditions = [];
  const params = [];
  if (query.domain) {
    conditions.push('domain_id = ?');
    params.push(query.domain);
  }
  if (query.type) {
    conditions.push('type = ?');
    params.push(query.type);
  }
  if (query.purpose) {
    conditions.push('purpose LIKE ?');
    params.push(`%${query.purpose}%`);
  }
  if (query.favorite) {
    conditions.push('is_favorite = 1');
  }
  if (query.q) {
    conditions.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${query.q}%`, `%${query.q}%`);
  }
  return { conditions, params };
};

const resourceController = {
  async list(req, res) {
    const domains = await all('SELECT * FROM domains');
    const { conditions, params } = buildFilters(req.query);
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const resources = await all(
      `SELECT resources.*, domains.name as domain_name FROM resources
       LEFT JOIN domains ON resources.domain_id = domains.id
       ${where}
       ORDER BY resources.created_at DESC`,
      params
    );
    res.render('resources/index', { resources, domains, query: req.query });
  },

  async showCreate(req, res) {
    const domains = await all('SELECT * FROM domains');
    res.render('resources/new', { domains });
  },

  async create(req, res) {
    const { title, description, domain_id, type, url, purpose } = req.body;
    const userId = req.session.user.id;

    let filePath = null;
    if (type === 'FILE' && req.file) {
      filePath = `/uploads/${req.file.filename}`;
    }

    await run(
      `INSERT INTO resources (user_id, domain_id, title, description, type, file_path, url, purpose)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, domain_id || null, title, description, type, filePath, url, purpose]
    );

    req.session.success = 'Resource added';
    res.redirect('/resources');
  },

  async editForm(req, res) {
    const resource = await get('SELECT * FROM resources WHERE id = ?', [req.params.id]);
    const domains = await all('SELECT * FROM domains');
    if (!resource) return res.redirect('/resources');
    res.render('resources/edit', { resource, domains });
  },

  async update(req, res) {
    const { title, description, domain_id, type, url, purpose } = req.body;
    let resource = await get('SELECT * FROM resources WHERE id = ?', [req.params.id]);
    if (!resource) return res.redirect('/resources');

    let filePath = resource.file_path;
    if (type === 'FILE' && req.file) {
      // delete old file if exists
      if (filePath) {
        const existing = path.join(__dirname, '..', 'public', filePath);
        if (fs.existsSync(existing)) fs.unlinkSync(existing);
      }
      filePath = `/uploads/${req.file.filename}`;
    }

    await run(
      `UPDATE resources
       SET domain_id = ?, title = ?, description = ?, type = ?, file_path = ?, url = ?, purpose = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [domain_id || null, title, description, type, filePath, url, purpose, req.params.id]
    );

    req.session.success = 'Resource updated';
    res.redirect('/resources');
  },

  async remove(req, res) {
    const resource = await get('SELECT * FROM resources WHERE id = ?', [req.params.id]);
    if (resource && resource.file_path) {
      const fileLocation = path.join(__dirname, '..', 'public', resource.file_path);
      if (fs.existsSync(fileLocation)) fs.unlinkSync(fileLocation);
    }
    await run('DELETE FROM resources WHERE id = ?', [req.params.id]);
    req.session.success = 'Resource deleted';
    res.redirect('/resources');
  },

  async toggleFavorite(req, res) {
    const resource = await get('SELECT * FROM resources WHERE id = ?', [req.params.id]);
    if (!resource) return res.redirect('/resources');
    const newValue = resource.is_favorite ? 0 : 1;
    await run('UPDATE resources SET is_favorite = ? WHERE id = ?', [newValue, req.params.id]);
    res.redirect('/resources');
  },
};

module.exports = resourceController;
