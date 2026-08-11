const clientesService = require('../services/clientesService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { clientes, meta } = await clientesService.listar(req.query);
  return respuestaExito(res, 200, clientes, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const cliente = await clientesService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, cliente);
});

const crear = asyncHandler(async (req, res) => {
  const cliente = await clientesService.crear(req.body);
  return respuestaExito(res, 201, cliente);
});

const actualizar = asyncHandler(async (req, res) => {
  const cliente = await clientesService.actualizar(Number(req.params.id), req.body);
  return respuestaExito(res, 200, cliente);
});

const activar = asyncHandler(async (req, res) => {
  const cliente = await clientesService.activar(Number(req.params.id));
  return respuestaExito(res, 200, cliente);
});

const desactivar = asyncHandler(async (req, res) => {
  const cliente = await clientesService.desactivar(Number(req.params.id));
  return respuestaExito(res, 200, cliente);
});

const eliminar = asyncHandler(async (req, res) => {
  await clientesService.eliminar(Number(req.params.id));
  return respuestaExito(res, 200, { eliminado: true });
});

const historial = asyncHandler(async (req, res) => {
  const data = await clientesService.historial(Number(req.params.id));
  return respuestaExito(res, 200, data);
});

const saldo = asyncHandler(async (req, res) => {
  const data = await clientesService.saldoPendiente(Number(req.params.id));
  return respuestaExito(res, 200, data);
});

module.exports = { listar, obtener, crear, actualizar, activar, desactivar, eliminar, historial, saldo };
