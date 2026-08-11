const ventasRepository = require('../repositories/ventas.repository');
const clientesRepository = require('../repositories/clientes.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.clienteId) filtros.clienteId = Number(query.clienteId);
  if (query.fechaDesde) filtros.fechaDesde = query.fechaDesde;
  if (query.fechaHasta) filtros.fechaHasta = query.fechaHasta;
  if (query.search) filtros.search = query.search;

  const { total, ventas } = await ventasRepository.findAll(filtros);

  return {
    ventas: ventas.map((v) => v.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const venta = await ventasRepository.findById(id);
  if (!venta) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Venta no encontrada');
  }
  return venta.toPublico();
}

async function crear(datos, usuarioId) {
  const {
    numeroFactura,
    fecha,
    clienteId,
    valorTotal,
    cuotaInicial = 0,
    numeroCuotas,
    interes = 0,
    primerVencimiento,
    observaciones
  } = datos;

  const cliente = await clientesRepository.findById(clienteId);
  if (!cliente) {
    throw new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El cliente indicado no existe');
  }
  if (cliente.estado !== 'ACTIVO') {
    throw new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El cliente no está activo');
  }

  const baseFinanciada = valorTotal - cuotaInicial;
  const saldoFinanciado = redondear(baseFinanciada * (1 + interes / 100));
  const valorCuota = redondear(saldoFinanciado / numeroCuotas);

  const venta = await ventasRepository.create({
    numeroFactura,
    fecha: fecha || new Date().toISOString().slice(0, 10),
    clienteId,
    usuarioId,
    valorTotal,
    cuotaInicial,
    saldoFinanciado,
    numeroCuotas,
    interes,
    valorCuota,
    primerVencimiento,
    observaciones: observaciones || null
  });

  return venta.toPublico();
}

module.exports = { listar, obtenerPorId, crear };
