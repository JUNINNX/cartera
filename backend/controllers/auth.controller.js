const authService = require('../services/authService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const resultado = await authService.login(email, password);
  return respuestaExito(res, 200, resultado);
});

module.exports = { login };
