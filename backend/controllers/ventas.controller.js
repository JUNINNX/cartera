const ventasService = require('../services/ventasService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { ventas, meta } = await ventasService.listar(req.query);
  return respuestaExito(res, 200, ventas, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const venta = await ventasService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, venta);
});

const crear = asyncHandler(async (req, res) => {
  const venta = await ventasService.crear(req.body, req.usuario.id);
  return respuestaExito(res, 201, venta);
});

module.exports = { listar, obtener, crear };
