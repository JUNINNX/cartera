const { CODIGOS_ERROR } = require('../constants/errores');
const { respuestaError } = require('../utils/respuestaApi');

function notFound(req, res) {
  return respuestaError(res, 404, CODIGOS_ERROR.NO_ENCONTRADO, 'Recurso no encontrado');
}

module.exports = { notFound };
