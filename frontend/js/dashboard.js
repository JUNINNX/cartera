(function () {
  Layout.render('dashboard.html');

  function renderTarjetas(data) {
    const tarjetas = [
      { label: 'Clientes activos', valor: data.clientes },
      { label: 'Créditos activos', valor: data.creditosActivos },
      { label: 'Créditos vencidos', valor: data.creditosVencidos, danger: data.creditosVencidos > 0 },
      { label: 'Créditos pagados', valor: data.creditosPagados },
      { label: 'Cartera total', valor: UI.formatearMoneda(data.carteraTotal) },
      { label: 'Cartera vencida', valor: UI.formatearMoneda(data.carteraVencida), danger: data.carteraVencida > 0 },
      { label: 'Recaudo hoy', valor: UI.formatearMoneda(data.recaudo.hoy.total), success: true },
      { label: 'Recaudo semana', valor: UI.formatearMoneda(data.recaudo.semana.total), success: true },
      { label: 'Recaudo mes', valor: UI.formatearMoneda(data.recaudo.mes.total), success: true },
      { label: 'Mora promedio (días)', valor: data.moraPromedioDias },
      { label: 'Clientes en mora', valor: data.clientesEnMora, danger: data.clientesEnMora > 0 },
      { label: 'Créditos por vencer (7 días)', valor: data.creditosPorVencerSemana }
    ];

    document.getElementById('cards-grid').innerHTML = tarjetas
      .map(
        (t) => `
        <div class="card">
          <div class="card__label">${t.label}</div>
          <div class="card__value ${t.danger ? 'card__value--danger' : ''} ${t.success ? 'card__value--success' : ''}">
            ${t.valor}
          </div>
        </div>`
      )
      .join('');
  }

  function renderVencimientos(lista) {
    const tbody = document.getElementById('tabla-vencimientos');

    if (!lista.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No hay cuotas próximas a vencer</td></tr>';
      return;
    }

    tbody.innerHTML = lista
      .map(
        (c) => `
        <tr>
          <td>${c.clienteNombre}</td>
          <td>${c.numero}</td>
          <td>${UI.formatearFecha(c.fechaVencimiento)}</td>
          <td>${UI.formatearMoneda(c.valor)}</td>
          <td>${UI.formatearMoneda(c.saldo)}</td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    try {
      const respuesta = await Api.get('/dashboard');
      renderTarjetas(respuesta.data);
      renderVencimientos(respuesta.data.proximosVencimientos);
    } catch (error) {
      UI.error(error.message);
    }
  }

  cargar();
})();
