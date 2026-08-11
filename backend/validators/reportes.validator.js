const { ApiError, CODIGOS_ERROR } = require('../constants/errores');
const { ESTADOS_PAGO } = require('../constants/pagos');

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ESTADOS_VALIDOS = Object.values(ESTADOS_PAGO);

function validateFiltrosPagos(req, res, next) {
  const { fechaDesde, fechaHasta, estado, clienteId, usuarioId } = req.query;
  const errores = [];

  if (fechaDesde && !FECHA_REGEX.test(fechaDesde)) {
    errores.push('fechaDesde debe tener formato YYYY-MM-DD');
  }
  if (fechaHasta && !FECHA_REGEX.test(fechaHasta)) {
    errores.push('fechaHasta debe tener formato YYYY-MM-DD');
  }
  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    errores.push(`estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`);
  }
  if (clienteId && (!Number.isInteger(Number(clienteId)) || Number(clienteId) <= 0)) {
    errores.push('clienteId debe ser un entero positivo');
  }
  if (usuarioId && (!Number.isInteger(Number(usuarioId)) || Number(usuarioId) <= 0)) {
    errores.push('usuarioId debe ser un entero positivo');
  }

  if (errores.length > 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'Filtros de reporte inválidos', errores));
  }

  next();
}

module.exports = { validateFiltrosPagos };
