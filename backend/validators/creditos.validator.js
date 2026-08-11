const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El id debe ser un entero positivo'));
  }
  next();
}

function validateSolicitar(req, res, next) {
  const { ventaId } = req.body;
  if (!Number.isInteger(ventaId) || ventaId <= 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'ventaId es obligatorio y debe ser un entero positivo'));
  }
  next();
}

module.exports = { validateIdParam, validateSolicitar };
