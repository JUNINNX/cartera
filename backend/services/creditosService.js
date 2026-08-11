const creditosRepository = require('../repositories/creditos.repository');
const cuotasRepository = require('../repositories/cuotas.repository');
const ventasRepository = require('../repositories/ventas.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ejecutarTransaccion } = require('../utils/transaction');
const { sumarMeses } = require('../utils/fechas');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');
const { TRANSICIONES_VALIDAS } = require('../constants/creditos');

const hoy = () => new Date().toISOString().slice(0, 10);

function validarTransicion(estadoActual, estadoDestino) {
  const permitidos = TRANSICIONES_VALIDAS[estadoActual] || [];
  if (!permitidos.includes(estadoDestino)) {
    throw new ApiError(
      409,
      CODIGOS_ERROR.CONFLICTO,
      `No se puede pasar el crédito de ${estadoActual} a ${estadoDestino}`
    );
  }
}

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.estado) filtros.estado = query.estado;
  if (query.clienteId) filtros.clienteId = Number(query.clienteId);

  const { total, creditos } = await creditosRepository.findAll(filtros);

  return {
    creditos: creditos.map((c) => c.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const credito = await creditosRepository.findById(id);
  if (!credito) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Crédito no encontrado');
  }
  return credito.toPublico();
}

async function obtenerEntidad(id, client) {
  const credito = await creditosRepository.findById(id, client);
  if (!credito) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Crédito no encontrado');
  }
  return credito;
}

async function solicitar(ventaId) {
  const venta = await ventasRepository.findById(ventaId);
  if (!venta) {
    throw new ApiError(422, CODIGOS_ERROR.VALIDACION, 'La venta indicada no existe');
  }

  const existente = await creditosRepository.findByVentaId(ventaId);
  if (existente) {
    throw new ApiError(409, CODIGOS_ERROR.CONFLICTO, 'Esta venta ya tiene un crédito asociado');
  }

  const credito = await creditosRepository.create(ventaId);
  return credito.toPublico();
}

async function aprobar(id, usuarioAprobadorId) {
  const credito = await obtenerEntidad(id);
  validarTransicion(credito.estado, 'APROBADA');

  const actualizado = await creditosRepository.actualizarEstado(id, {
    estado: 'APROBADA',
    fechaAprobacion: hoy(),
    usuarioAprobadorId
  });
  return actualizado.toPublico();
}

async function rechazar(id) {
  const credito = await obtenerEntidad(id);
  validarTransicion(credito.estado, 'RECHAZADA');

  const actualizado = await creditosRepository.actualizarEstado(id, { estado: 'RECHAZADA' });
  return actualizado.toPublico();
}

async function desembolsar(id) {
  return ejecutarTransaccion(async (client) => {
    const credito = await obtenerEntidad(id, client);
    validarTransicion(credito.estado, 'DESEMBOLSADA');
    validarTransicion('DESEMBOLSADA', 'ACTIVA');

    const venta = await ventasRepository.findById(credito.ventaId);

    const cuotasAGenerar = [];
    let sumaCuotas = 0;
    for (let numero = 1; numero <= venta.numeroCuotas; numero++) {
      const fechaVencimiento = sumarMeses(venta.primerVencimiento, numero - 1);
      cuotasAGenerar.push({ numero, fechaVencimiento, valor: venta.valorCuota });
      sumaCuotas += venta.valorCuota;
    }

    const diferenciaRedondeo = Math.round((venta.saldoFinanciado - sumaCuotas) * 100) / 100;
    if (diferenciaRedondeo !== 0) {
      const ultima = cuotasAGenerar[cuotasAGenerar.length - 1];
      ultima.valor = Math.round((ultima.valor + diferenciaRedondeo) * 100) / 100;
    }

    await cuotasRepository.crearLote(id, cuotasAGenerar, client);

    const actualizado = await creditosRepository.actualizarEstado(
      id,
      {
        estado: 'ACTIVA',
        fechaDesembolso: hoy(),
        saldoPendiente: venta.saldoFinanciado
      },
      client
    );

    return actualizado.toPublico();
  });
}

async function cancelar(id) {
  const credito = await obtenerEntidad(id);
  validarTransicion(credito.estado, 'CANCELADA');

  const actualizado = await creditosRepository.actualizarEstado(id, { estado: 'CANCELADA' });
  return actualizado.toPublico();
}

async function finalizar(id) {
  const credito = await obtenerEntidad(id);
  validarTransicion(credito.estado, 'FINALIZADA');

  const actualizado = await creditosRepository.actualizarEstado(id, { estado: 'FINALIZADA' });
  return actualizado.toPublico();
}

async function obtenerCuotas(id) {
  await obtenerEntidad(id);
  const cuotas = await cuotasRepository.findByCreditoId(id);
  return cuotas.map((c) => c.toPublico());
}

module.exports = {
  listar,
  obtenerPorId,
  solicitar,
  aprobar,
  rechazar,
  desembolsar,
  cancelar,
  finalizar,
  obtenerCuotas
};
