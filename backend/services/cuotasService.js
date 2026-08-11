const cuotasRepository = require('../repositories/cuotas.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.estado) filtros.estado = query.estado;
  if (query.creditoId) filtros.creditoId = Number(query.creditoId);
  if (query.clienteId) filtros.clienteId = Number(query.clienteId);
  if (query.fechaDesde) filtros.fechaDesde = query.fechaDesde;
  if (query.fechaHasta) filtros.fechaHasta = query.fechaHasta;

  const { total, cuotas } = await cuotasRepository.findAll(filtros);

  return {
    cuotas: cuotas.map((c) => c.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const cuota = await cuotasRepository.findById(id);
  if (!cuota) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Cuota no encontrada');
  }
  return cuota.toPublico();
}

async function marcarVencidas() {
  const cantidad = await cuotasRepository.marcarVencidasHastaHoy();
  return { cuotasMarcadasVencidas: cantidad };
}

module.exports = { listar, obtenerPorId, marcarVencidas };
