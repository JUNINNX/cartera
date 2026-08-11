const { ApiError, CODIGOS_ERROR } = require('../constants/errores');
const { METODOS_PAGO } = require('../constants/pagos');

const METODOS_VALIDOS = Object.values(METODOS_PAGO);

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El id debe ser un entero positivo'));
  }
  next();
}

function validateCrearPago(req, res, next) {
  const { cuotaId, valor, metodo, observaciones } = req.body;
  const errores = [];

  if (!Number.isInteger(cuotaId) || cuotaId <= 0) {
    errores.push('cuotaId es obligatorio y debe ser un entero positivo');
  }
  if (typeof valor !== 'number' || valor <= 0) {
    errores.push('valor es obligatorio y debe ser mayor a 0');
  }
  if (!metodo || !METODOS_VALIDOS.includes(metodo)) {
    errores.push(`metodo es obligatorio y debe ser uno de: ${METODOS_VALIDOS.join(', ')}`);
  }
  if (observaciones !== undefined && typeof observaciones !== 'string') {
    errores.push('observaciones debe ser texto');
  }

  if (errores.length > 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'Datos de pago inválidos', errores));
  }

  next();
}

module.exports = { validateIdParam, validateCrearPago };
