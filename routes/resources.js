const express = require('express');
const path = require('path');
const multer = require('multer');
const resourceController = require('../controllers/resourceController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({ storage });

router.get('/', resourceController.list);
router.get('/new', resourceController.showCreate);
router.post('/', upload.single('file'), resourceController.create);
router.get('/:id/edit', resourceController.editForm);
router.post('/:id', upload.single('file'), resourceController.update);
router.post('/:id/delete', resourceController.remove);
router.post('/:id/favorite', resourceController.toggleFavorite);

module.exports = router;
