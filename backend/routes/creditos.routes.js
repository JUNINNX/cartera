const { Router } = require('express');
const creditosController = require('../controllers/creditos.controller');
const { validateIdParam, validateSolicitar } = require('../validators/creditos.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

const puedeGestionar = permitirRoles(ROLES.ADMINISTRADOR, ROLES.CONTABILIDAD);

router.use(auth);

router.get('/', creditosController.listar);
router.get('/:id', validateIdParam, creditosController.obtener);
router.get('/:id/cuotas', validateIdParam, creditosController.cuotas);

router.post('/', puedeGestionar, validateSolicitar, creditosController.solicitar);
router.patch('/:id/aprobar', puedeGestionar, validateIdParam, creditosController.aprobar);
router.patch('/:id/rechazar', puedeGestionar, validateIdParam, creditosController.rechazar);
router.patch('/:id/desembolsar', puedeGestionar, validateIdParam, creditosController.desembolsar);
router.patch('/:id/cancelar', puedeGestionar, validateIdParam, creditosController.cancelar);
router.patch('/:id/finalizar', puedeGestionar, validateIdParam, creditosController.finalizar);

module.exports = router;
