const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function permitirRoles(...rolesPermitidos) {
  return function (req, res, next) {
    if (!req.usuario) {
      return next(new ApiError(401, CODIGOS_ERROR.NO_AUTENTICADO, 'No autenticado'));
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return next(new ApiError(403, CODIGOS_ERROR.NO_AUTORIZADO, 'No tiene permisos para esta acción'));
    }

    next();
  };
}

module.exports = { permitirRoles };
