function sumarMeses(fecha, meses) {
  let anio;
  let mes;
  let dia;

  if (fecha instanceof Date) {
    anio = fecha.getUTCFullYear();
    mes = fecha.getUTCMonth() + 1;
    dia = fecha.getUTCDate();
  } else {
    [anio, mes, dia] = fecha.split('-').map(Number);
  }

  const resultado = new Date(Date.UTC(anio, mes - 1, dia));
  resultado.setUTCMonth(resultado.getUTCMonth() + meses);
  return resultado.toISOString().slice(0, 10);
}

module.exports = { sumarMeses };
