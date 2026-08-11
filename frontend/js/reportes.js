(function () {
  Layout.render('reportes.html');

  const tbody = document.getElementById('tabla-reporte');
  const resumenEl = document.getElementById('resumen');

  function construirQuery() {
    const params = new URLSearchParams();
    const clienteId = document.getElementById('f-cliente-id').value;
    const usuarioId = document.getElementById('f-usuario-id').value;
    const fechaDesde = document.getElementById('f-fecha-desde').value;
    const fechaHasta = document.getElementById('f-fecha-hasta').value;
    const estado = document.getElementById('f-estado').value;

    if (clienteId) params.set('clienteId', clienteId);
    if (usuarioId) params.set('usuarioId', usuarioId);
    if (fechaDesde) params.set('fechaDesde', fechaDesde);
    if (fechaHasta) params.set('fechaHasta', fechaHasta);
    if (estado) params.set('estado', estado);

    return params.toString();
  }

  function renderFilas(pagos) {
    if (!pagos.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Sin resultados para estos filtros</td></tr>';
      return;
    }

    tbody.innerHTML = pagos
      .map(
        (p) => `
        <tr>
          <td>${UI.formatearFecha(p.fecha)}</td>
          <td>${p.clienteNombre}</td>
          <td>${p.clienteDocumento}</td>
          <td>${p.cuotaNumero}</td>
          <td>${UI.formatearMoneda(p.valor)}</td>
          <td>${p.metodo}</td>
          <td>${UI.badgeEstado(p.estado)}</td>
          <td>${p.usuarioNombre}</td>
        </tr>`
      )
      .join('');
  }

  async function filtrar() {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/reportes/pagos?${construirQuery()}`);
      renderFilas(respuesta.data);
      resumenEl.textContent = `${respuesta.meta.cantidad} pago(s) — Total: ${UI.formatearMoneda(respuesta.meta.totalValor)}`;
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">${error.message}</td></tr>`;
    }
  }

  async function descargar(ruta, nombreArchivo) {
    try {
      const respuesta = await Api.get(`${ruta}?${construirQuery()}`);
      const blob = await respuesta.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      UI.error(error.message || 'No se pudo generar el archivo');
    }
  }

  document.getElementById('btn-filtrar').addEventListener('click', filtrar);
  document.getElementById('btn-excel').addEventListener('click', () => descargar('/reportes/pagos/excel', 'reporte-pagos.xlsx'));
  document.getElementById('btn-pdf').addEventListener('click', () => descargar('/reportes/pagos/pdf', 'reporte-pagos.pdf'));

  filtrar();
})();
