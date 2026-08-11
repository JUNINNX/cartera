const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validateLogin } = require('../validators/auth.validator');

const router = Router();

router.post('/login', validateLogin, authController.login);

module.exports = router;
