const { Router } = require('express');
const pagosController = require('../controllers/pagos.controller');
const { validateIdParam, validateCrearPago } = require('../validators/pagos.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

router.use(auth);

router.get('/', pagosController.listar);
router.get('/:id', validateIdParam, pagosController.obtener);
router.post('/', permitirRoles(ROLES.ADMINISTRADOR, ROLES.CONTABILIDAD), validateCrearPago, pagosController.registrar);
router.patch('/:id/anular', permitirRoles(ROLES.ADMINISTRADOR), validateIdParam, pagosController.anular);

module.exports = router;
