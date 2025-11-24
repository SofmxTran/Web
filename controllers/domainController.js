const { all, get, run } = require('../db');

const domainController = {
  async list(req, res) {
    const domains = await all('SELECT * FROM domains');
    const error = req.session.error;
    delete req.session.error;
    res.render('domains/index', { domains, error });
  },

  async create(req, res) {
    const { name, description } = req.body;
    if (!name) {
      req.session.error = 'Name is required';
      return res.redirect('/domains');
    }
    await run('INSERT INTO domains (name, description) VALUES (?, ?)', [name, description]);
    req.session.success = 'Domain created';
    res.redirect('/domains');
  },

  async editForm(req, res) {
    const domain = await get('SELECT * FROM domains WHERE id = ?', [req.params.id]);
    if (!domain) return res.redirect('/domains');
    res.render('domains/edit', { domain });
  },

  async update(req, res) {
    const { name, description } = req.body;
    await run('UPDATE domains SET name = ?, description = ? WHERE id = ?', [name, description, req.params.id]);
    req.session.success = 'Domain updated';
    res.redirect('/domains');
  },

  async remove(req, res) {
    const domainId = req.params.id;
    const usage = await get('SELECT COUNT(*) as count FROM resources WHERE domain_id = ?', [domainId]);
    if (usage && usage.count > 0) {
      req.session.error = 'Cannot delete domain with linked resources';
      return res.redirect('/domains');
    }
    await run('DELETE FROM domains WHERE id = ?', [domainId]);
    req.session.success = 'Domain deleted';
    res.redirect('/domains');
  },
};

module.exports = domainController;
