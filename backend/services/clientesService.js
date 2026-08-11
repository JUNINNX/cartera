const clientesRepository = require('../repositories/clientes.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.search) filtros.search = query.search;
  if (query.estado) filtros.estado = query.estado;

  const { total, clientes } = await clientesRepository.findAll(filtros);

  return {
    clientes: clientes.map((c) => c.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const cliente = await clientesRepository.findById(id);
  if (!cliente) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Cliente no encontrado');
  }
  return cliente.toPublico();
}

async function crear(datos) {
  const cliente = await clientesRepository.create(datos);
  return cliente.toPublico();
}

async function actualizar(id, datos) {
  await obtenerPorId(id);
  const cliente = await clientesRepository.update(id, datos);
  return cliente.toPublico();
}

async function activar(id) {
  await obtenerPorId(id);
  const cliente = await clientesRepository.setEstado(id, 'ACTIVO');
  return cliente.toPublico();
}

async function desactivar(id) {
  await obtenerPorId(id);
  const cliente = await clientesRepository.setEstado(id, 'INACTIVO');
  return cliente.toPublico();
}

async function eliminar(id) {
  await obtenerPorId(id);
  const eliminado = await clientesRepository.deleteById(id);
  if (!eliminado) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Cliente no encontrado');
  }
}

async function historial(id) {
  await obtenerPorId(id);
  return clientesRepository.historial(id);
}

async function saldoPendiente(id) {
  await obtenerPorId(id);
  const saldo = await clientesRepository.saldoPendiente(id);
  return { clienteId: id, saldoPendiente: saldo };
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  activar,
  desactivar,
  eliminar,
  historial,
  saldoPendiente
};
