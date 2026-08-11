const { Router } = require('express');
const usuariosController = require('../controllers/usuarios.controller');
const {
  validateIdParam,
  validateCrear,
  validateActualizar,
  validateCambiarPassword
} = require('../validators/usuarios.validator');
const { auth } = require('../middleware/auth');
const { permitirRoles } = require('../middleware/roles');
const { ROLES } = require('../constants/roles');

const router = Router();

router.use(auth, permitirRoles(ROLES.ADMINISTRADOR));

router.get('/', usuariosController.listar);
router.get('/:id', validateIdParam, usuariosController.obtener);
router.post('/', validateCrear, usuariosController.crear);
router.put('/:id', validateIdParam, validateActualizar, usuariosController.actualizar);
router.patch('/:id/password', validateIdParam, validateCambiarPassword, usuariosController.cambiarPassword);
router.patch('/:id/activar', validateIdParam, usuariosController.activar);
router.patch('/:id/desactivar', validateIdParam, usuariosController.desactivar);
router.delete('/:id', validateIdParam, usuariosController.eliminar);

module.exports = router;
