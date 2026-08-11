function respuestaExito(res, status, data, meta = null) {
  const body = { status: 'ok', data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function respuestaError(res, status, codigo, mensaje, detalles = null) {
  const body = { status: 'error', codigo, message: mensaje };
  if (detalles) body.detalles = detalles;
  return res.status(status).json(body);
}

module.exports = { respuestaExito, respuestaError };
