const pagosRepository = require('../repositories/pagos.repository');
const cuotasRepository = require('../repositories/cuotas.repository');
const creditosRepository = require('../repositories/creditos.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ejecutarTransaccion } = require('../utils/transaction');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.creditoId) filtros.creditoId = Number(query.creditoId);
  if (query.cuotaId) filtros.cuotaId = Number(query.cuotaId);
  if (query.clienteId) filtros.clienteId = Number(query.clienteId);
  if (query.estado) filtros.estado = query.estado;
  if (query.fechaDesde) filtros.fechaDesde = query.fechaDesde;
  if (query.fechaHasta) filtros.fechaHasta = query.fechaHasta;

  const { total, pagos } = await pagosRepository.findAll(filtros);

  return {
    pagos: pagos.map((p) => p.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const pago = await pagosRepository.findById(id);
  if (!pago) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Pago no encontrado');
  }
  return pago.toPublico();
}

async function registrar({ cuotaId, valor, metodo, observaciones }, usuarioId) {
  return ejecutarTransaccion(async (client) => {
    const cuota = await cuotasRepository.findById(cuotaId, client, true);
    if (!cuota) {
      throw new ApiError(422, CODIGOS_ERROR.VALIDACION, 'La cuota indicada no existe');
    }

    const credito = await creditosRepository.findById(cuota.creditoId, client, true);
    if (!credito) {
      throw new ApiError(422, CODIGOS_ERROR.VALIDACION, 'El crédito de la cuota no existe');
    }

    if (credito.estado !== 'ACTIVA') {
      throw new ApiError(
        409,
        CODIGOS_ERROR.CONFLICTO,
        `No se pueden registrar pagos a un crédito en estado ${credito.estado}`
      );
    }

    if (cuota.estado === 'PAGADA') {
      throw new ApiError(409, CODIGOS_ERROR.CONFLICTO, 'La cuota ya está pagada en su totalidad');
    }

    if (valor > cuota.saldo) {
      throw new ApiError(
        422,
        CODIGOS_ERROR.VALIDACION,
        `El valor del pago (${valor}) no puede ser mayor al saldo de la cuota (${cuota.saldo})`
      );
    }

    const pago = await pagosRepository.create(
      {
        creditoId: credito.id,
        cuotaId: cuota.id,
        clienteId: credito.clienteId,
        usuarioId,
        valor,
        metodo,
        observaciones: observaciones || null
      },
      client
    );

    const nuevoSaldoCuota = redondear(cuota.saldo - valor);
    const nuevoEstadoCuota = nuevoSaldoCuota === 0 ? 'PAGADA' : 'PARCIAL';
    await cuotasRepository.actualizarSaldoEstado(
      cuota.id,
      { saldo: nuevoSaldoCuota, estado: nuevoEstadoCuota },
      client
    );

    const nuevoSaldoCredito = redondear(credito.saldoPendiente - valor);
    const camposCredito = { saldoPendiente: nuevoSaldoCredito };
    if (nuevoSaldoCredito === 0) {
      camposCredito.estado = 'PAGADA';
    }
    await creditosRepository.actualizarEstado(credito.id, camposCredito, client);

    return pago.toPublico();
  });
}

async function anular(id) {
  return ejecutarTransaccion(async (client) => {
    const pago = await pagosRepository.findById(id, client);
    if (!pago) {
      throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Pago no encontrado');
    }
    if (pago.estado === 'ANULADO') {
      throw new ApiError(409, CODIGOS_ERROR.CONFLICTO, 'El pago ya está anulado');
    }

    const cuota = await cuotasRepository.findById(pago.cuotaId, client, true);
    const credito = await creditosRepository.findById(pago.creditoId, client, true);

    if (credito.estado === 'FINALIZADA') {
      throw new ApiError(409, CODIGOS_ERROR.CONFLICTO, 'No se puede anular un pago de un crédito finalizado');
    }

    const nuevoSaldoCuota = redondear(Math.min(cuota.saldo + pago.valor, cuota.valor));
    const nuevoEstadoCuota = nuevoSaldoCuota === cuota.valor ? 'PENDIENTE' : 'PARCIAL';
    await cuotasRepository.actualizarSaldoEstado(
      cuota.id,
      { saldo: nuevoSaldoCuota, estado: nuevoEstadoCuota },
      client
    );

    const nuevoSaldoCredito = redondear(credito.saldoPendiente + pago.valor);
    const camposCredito = { saldoPendiente: nuevoSaldoCredito };
    if (credito.estado === 'PAGADA' && nuevoSaldoCredito > 0) {
      camposCredito.estado = 'ACTIVA';
    }
    await creditosRepository.actualizarEstado(credito.id, camposCredito, client);

    const pagoActualizado = await pagosRepository.setEstado(id, 'ANULADO', client);
    return pagoActualizado.toPublico();
  });
}

module.exports = { listar, obtenerPorId, registrar, anular };
