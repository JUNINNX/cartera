const dashboardRepository = require('../repositories/dashboard.repository');

function inicioDeMes() {
  const hoy = new Date();
  return new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1)).toISOString().slice(0, 10);
}

function inicioDeSemana() {
  const hoy = new Date();
  const hace6dias = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate() - 6));
  return hace6dias.toISOString().slice(0, 10);
}

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

async function obtenerResumen() {
  const [
    clientesActivos,
    creditosActivos,
    creditosVencidos,
    carteraTotal,
    carteraVencida,
    pagosHoy,
    pagosSemana,
    pagosMes,
    creditosPagados,
    moraPromedio,
    clientesEnMora,
    proximosVencimientos,
    creditosPorVencerSemana
  ] = await Promise.all([
    dashboardRepository.contarClientesActivos(),
    dashboardRepository.contarCreditosActivos(),
    dashboardRepository.contarCreditosVencidos(),
    dashboardRepository.carteraTotal(),
    dashboardRepository.carteraVencida(),
    dashboardRepository.pagosPorRango(hoyISO()),
    dashboardRepository.pagosPorRango(inicioDeSemana()),
    dashboardRepository.pagosPorRango(inicioDeMes()),
    dashboardRepository.contarCreditosPagados(),
    dashboardRepository.moraPromedio(),
    dashboardRepository.contarClientesEnMora(),
    dashboardRepository.proximosVencimientos(10),
    dashboardRepository.contarCreditosPorVencerSemana()
  ]);

  return {
    clientes: clientesActivos,
    creditosActivos,
    creditosVencidos,
    carteraTotal,
    carteraVencida,
    creditosPagados,
    recaudo: {
      hoy: pagosHoy,
      semana: pagosSemana,
      mes: pagosMes
    },
    moraPromedioDias: moraPromedio,
    clientesEnMora,
    creditosPorVencerSemana,
    proximosVencimientos
  };
}

module.exports = { obtenerResumen };
