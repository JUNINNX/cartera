const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function crearRateLimiter({ ventanaMs, maxIntentos }) {
  const intentosPorIp = new Map();

  setInterval(() => {
    const ahora = Date.now();
    for (const [ip, registro] of intentosPorIp.entries()) {
      if (ahora - registro.inicio > ventanaMs) {
        intentosPorIp.delete(ip);
      }
    }
  }, ventanaMs).unref();

  return function rateLimiter(req, res, next) {
    const ip = req.ip;
    const ahora = Date.now();
    const registro = intentosPorIp.get(ip);

    if (!registro || ahora - registro.inicio > ventanaMs) {
      intentosPorIp.set(ip, { inicio: ahora, intentos: 1 });
      return next();
    }

    registro.intentos++;

    if (registro.intentos > maxIntentos) {
      const segundosRestantes = Math.ceil((ventanaMs - (ahora - registro.inicio)) / 1000);
      return next(
        new ApiError(
          429,
          CODIGOS_ERROR.CONFLICTO,
          `Demasiados intentos. Intenta de nuevo en ${segundosRestantes} segundos`
        )
      );
    }

    next();
  };
}

module.exports = { crearRateLimiter };
