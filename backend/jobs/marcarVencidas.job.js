const cuotasRepository = require('../repositories/cuotas.repository');

const UN_DIA_MS = 24 * 60 * 60 * 1000;

function msHastaProximaMedianoche() {
  const ahora = new Date();
  const proximaMedianoche = new Date(
    Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate() + 1, 0, 5, 0)
  );
  return proximaMedianoche.getTime() - ahora.getTime();
}

async function ejecutar() {
  try {
    const cantidad = await cuotasRepository.marcarVencidasHastaHoy();
    if (cantidad > 0) {
      console.log(`Job marcarVencidas: ${cantidad} cuota(s) marcadas como VENCIDA`);
    }
  } catch (error) {
    console.error('Error ejecutando el job marcarVencidas:', error.message);
  }
}

function iniciarJobMarcarVencidas() {
  ejecutar();
  setTimeout(function programarDiario() {
    ejecutar();
    setInterval(ejecutar, UN_DIA_MS);
  }, msHastaProximaMedianoche());
}

module.exports = { iniciarJobMarcarVencidas };
