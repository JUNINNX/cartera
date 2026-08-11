const { Router } = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { auth } = require('../middleware/auth');

const router = Router();

router.use(auth);

router.get('/', dashboardController.resumen);

module.exports = router;
