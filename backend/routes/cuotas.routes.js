const { Router } = require('express');
const cuotasController = require('../controllers/cuotas.controller');
const { validateIdParam } = require('../validators/cuotas.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

router.use(auth);

router.get('/', cuotasController.listar);
router.get('/:id', validateIdParam, cuotasController.obtener);
router.post('/marcar-vencidas', permitirRoles(ROLES.ADMINISTRADOR), cuotasController.marcarVencidas);

module.exports = router;
