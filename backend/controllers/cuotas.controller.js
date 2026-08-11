const cuotasService = require('../services/cuotasService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { cuotas, meta } = await cuotasService.listar(req.query);
  return respuestaExito(res, 200, cuotas, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const cuota = await cuotasService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, cuota);
});

const marcarVencidas = asyncHandler(async (req, res) => {
  const resultado = await cuotasService.marcarVencidas();
  return respuestaExito(res, 200, resultado);
});

module.exports = { listar, obtener, marcarVencidas };
