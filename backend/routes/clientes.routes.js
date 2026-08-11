const { Router } = require('express');
const clientesController = require('../controllers/clientes.controller');
const { validateIdParam, validateCliente } = require('../validators/clientes.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

const puedeEscribir = permitirRoles(ROLES.ADMINISTRADOR, ROLES.CONTABILIDAD);

router.use(auth);

router.get('/', clientesController.listar);
router.get('/:id', validateIdParam, clientesController.obtener);
router.get('/:id/historial', validateIdParam, clientesController.historial);
router.get('/:id/saldo', validateIdParam, clientesController.saldo);

router.post('/', puedeEscribir, validateCliente, clientesController.crear);
router.put('/:id', puedeEscribir, validateIdParam, validateCliente, clientesController.actualizar);
router.patch('/:id/activar', puedeEscribir, validateIdParam, clientesController.activar);
router.patch('/:id/desactivar', puedeEscribir, validateIdParam, clientesController.desactivar);
router.delete('/:id', puedeEscribir, validateIdParam, clientesController.eliminar);

module.exports = router;
