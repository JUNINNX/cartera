const { ApiError, CODIGOS_ERROR } = require('../constants/errores');
const { respuestaError } = require('../utils/respuestaApi');

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return respuestaError(res, err.status, err.codigo, err.message, err.detalles);
  }

  if (err.code === '23505') {
    return respuestaError(res, 409, CODIGOS_ERROR.CONFLICTO, 'El registro ya existe');
  }

  if (err.code === '23503') {
    return respuestaError(
      res,
      409,
      CODIGOS_ERROR.CONFLICTO,
      'La operación viola una relación existente en la base de datos'
    );
  }

  if (err.code === '23514') {
    return respuestaError(res, 422, CODIGOS_ERROR.VALIDACION, 'Los datos no cumplen las restricciones permitidas');
  }

  console.error(err.stack);
  return respuestaError(res, 500, CODIGOS_ERROR.ERROR_INTERNO, 'Error interno del servidor');
}

module.exports = { errorHandler };
