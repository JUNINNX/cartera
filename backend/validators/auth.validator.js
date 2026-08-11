const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  const errores = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errores.push('El email es obligatorio y debe tener un formato válido');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errores.push('La contraseña es obligatoria y debe tener al menos 6 caracteres');
  }

  if (errores.length > 0) {
    return next(new ApiError(422, CODIGOS_ERROR.VALIDACION, 'Datos de login inválidos', errores));
  }

  next();
}

module.exports = { validateLogin };
