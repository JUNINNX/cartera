const usuariosService = require('../services/usuariosService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const listar = asyncHandler(async (req, res) => {
  const { usuarios, meta } = await usuariosService.listar(req.query);
  return respuestaExito(res, 200, usuarios, meta);
});

const obtener = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.obtenerPorId(Number(req.params.id));
  return respuestaExito(res, 200, usuario);
});

const crear = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.crear(req.body);
  return respuestaExito(res, 201, usuario);
});

const actualizar = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.actualizar(Number(req.params.id), req.body);
  return respuestaExito(res, 200, usuario);
});

const cambiarPassword = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.cambiarPassword(Number(req.params.id), req.body.password);
  return respuestaExito(res, 200, usuario);
});

const activar = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.activar(Number(req.params.id));
  return respuestaExito(res, 200, usuario);
});

const desactivar = asyncHandler(async (req, res) => {
  const usuario = await usuariosService.desactivar(Number(req.params.id));
  return respuestaExito(res, 200, usuario);
});

const eliminar = asyncHandler(async (req, res) => {
  await usuariosService.eliminar(Number(req.params.id));
  return respuestaExito(res, 200, { eliminado: true });
});

module.exports = { listar, obtener, crear, actualizar, cambiarPassword, activar, desactivar, eliminar };
