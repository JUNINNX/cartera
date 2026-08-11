const bcrypt = require('bcrypt');
const usuariosRepository = require('../repositories/usuarios.repository');
const { firmarToken } = require('../utils/jwt');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

async function login(email, password) {
  const usuario = await usuariosRepository.findByEmail(email);

  if (!usuario) {
    throw new ApiError(401, CODIGOS_ERROR.NO_AUTENTICADO, 'Credenciales inválidas');
  }

  if (!usuario.activo) {
    throw new ApiError(403, CODIGOS_ERROR.NO_AUTORIZADO, 'El usuario está desactivado');
  }

  const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
  if (!passwordValida) {
    throw new ApiError(401, CODIGOS_ERROR.NO_AUTENTICADO, 'Credenciales inválidas');
  }

  const token = firmarToken({ id: usuario.id, rol: usuario.rolNombre });

  return { token, usuario: usuario.toPublico() };
}

module.exports = { login };
