const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El id debe ser un entero positivo'));
  }
  next();
}

module.exports = { validateIdParam };
