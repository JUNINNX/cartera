const pagosService = require('../services/pagosService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { pagos, meta } = await pagosService.listar(req.query);
  return respuestaExito(res, 200, pagos, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const pago = await pagosService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, pago);
});

const registrar = asyncHandler(async (req, res) => {
  const pago = await pagosService.registrar(req.body, req.usuario.id);
  return respuestaExito(res, 201, pago);
});

const anular = asyncHandler(async (req, res) => {
  const pago = await pagosService.anular(Number(req.params.id));
  return respuestaExito(res, 200, pago);
});

module.exports = { listar, obtener, registrar, anular };
