const { Router } = require('express');
const ventasController = require('../controllers/ventas.controller');
const { validateIdParam, validateCrearVenta } = require('../validators/ventas.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

const puedeEscribir = permitirRoles(ROLES.ADMINISTRADOR, ROLES.CONTABILIDAD);

router.use(auth);

router.get('/', ventasController.listar);
router.get('/:id', validateIdParam, ventasController.obtener);
router.post('/', puedeEscribir, validateCrearVenta, ventasController.crear);

module.exports = router;
