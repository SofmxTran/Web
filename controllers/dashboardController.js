const { all, get } = require('../db');

const dashboardController = {
  async index(req, res) {
    const totalResources = await get('SELECT COUNT(*) as count FROM resources');
    const totalDomains = await get('SELECT COUNT(*) as count FROM domains');
    const recent = await all(
      `SELECT resources.*, domains.name as domain_name FROM resources
       LEFT JOIN domains ON resources.domain_id = domains.id
       ORDER BY resources.created_at DESC LIMIT 5`
    );
    const favorites = await all(
      `SELECT resources.*, domains.name as domain_name FROM resources
       LEFT JOIN domains ON resources.domain_id = domains.id
       WHERE is_favorite = 1
       ORDER BY resources.updated_at DESC LIMIT 5`
    );

    res.render('dashboard', {
      stats: {
        resources: totalResources ? totalResources.count : 0,
        domains: totalDomains ? totalDomains.count : 0,
      },
      recent,
      favorites,
    });
  },
};

module.exports = dashboardController;
