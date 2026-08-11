const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function lanzarSiHayErrores(errores, next) {
  if (errores.length > 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'Datos inválidos', errores));
  }
  return null;
}

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El id debe ser un entero positivo'));
  }
  next();
}

function validateCliente(req, res, next) {
  const { documento, nombre, telefono, correo, direccion, ciudad } = req.body;
  const errores = [];

  if (!documento || typeof documento !== 'string' || documento.trim().length < 3) {
    errores.push('documento es obligatorio y debe tener al menos 3 caracteres');
  }
  if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 3) {
    errores.push('nombre es obligatorio y debe tener al menos 3 caracteres');
  }
  if (correo && !EMAIL_REGEX.test(correo)) {
    errores.push('correo debe tener un formato válido');
  }
  if (telefono && typeof telefono !== 'string') {
    errores.push('telefono debe ser texto');
  }
  if (direccion && typeof direccion !== 'string') {
    errores.push('direccion debe ser texto');
  }
  if (ciudad && typeof ciudad !== 'string') {
    errores.push('ciudad debe ser texto');
  }

  if (lanzarSiHayErrores(errores, next)) return;
  next();
}

module.exports = { validateIdParam, validateCliente };
