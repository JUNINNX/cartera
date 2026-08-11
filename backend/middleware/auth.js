const { verificarToken } = require('../utils/jwt');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new ApiError(401, CODIGOS_ERROR.NO_AUTENTICADO, 'Token no proporcionado'));
  }

  const token = header.substring(7);

  try {
    const payload = verificarToken(token);
    req.usuario = { id: payload.id, rol: payload.rol };
    next();
  } catch (error) {
    return next(new ApiError(401, CODIGOS_ERROR.NO_AUTENTICADO, 'Token inválido o expirado'));
  }
}

module.exports = { auth };
