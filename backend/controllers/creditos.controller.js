const creditosService = require('../services/creditosService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { creditos, meta } = await creditosService.listar(req.query);
  return respuestaExito(res, 200, creditos, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const credito = await creditosService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, credito);
});

const cuotas = asyncHandler(async (req, res) => {
  const data = await creditosService.obtenerCuotas(Number(req.params.id));
  return respuestaExito(res, 200, data);
});

const solicitar = asyncHandler(async (req, res) => {
  const credito = await creditosService.solicitar(req.body.ventaId);
  return respuestaExito(res, 201, credito);
});

const aprobar = asyncHandler(async (req, res) => {
  const credito = await creditosService.aprobar(Number(req.params.id), req.usuario.id);
  return respuestaExito(res, 200, credito);
});

const rechazar = asyncHandler(async (req, res) => {
  const credito = await creditosService.rechazar(Number(req.params.id));
  return respuestaExito(res, 200, credito);
});

const desembolsar = asyncHandler(async (req, res) => {
  const credito = await creditosService.desembolsar(Number(req.params.id));
  return respuestaExito(res, 200, credito);
});

const cancelar = asyncHandler(async (req, res) => {
  const credito = await creditosService.cancelar(Number(req.params.id));
  return respuestaExito(res, 200, credito);
});

const finalizar = asyncHandler(async (req, res) => {
  const credito = await creditosService.finalizar(Number(req.params.id));
  return respuestaExito(res, 200, credito);
});

module.exports = { listar, obtener, cuotas, solicitar, aprobar, rechazar, desembolsar, cancelar, finalizar };
