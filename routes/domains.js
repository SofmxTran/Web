const express = require('express');
const domainController = require('../controllers/domainController');

const router = express.Router();

router.get('/', domainController.list);
router.post('/', domainController.create);
router.get('/:id/edit', domainController.editForm);
router.post('/:id', domainController.update);
router.post('/:id/delete', domainController.remove);

module.exports = router;
