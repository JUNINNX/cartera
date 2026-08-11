(function () {
  Layout.render('creditos.html');
  const puedeGestionar = ['ADMINISTRADOR', 'CONTABILIDAD'].includes(Api.getUsuario().rol);

  let paginaActual = 1;

  const tbody = document.getElementById('tabla-creditos');
  const paginacionEl = document.getElementById('paginacion');
  const selectEstado = document.getElementById('filtro-estado');
  const btnSolicitar = document.getElementById('btn-solicitar');

  if (puedeGestionar) {
    btnSolicitar.classList.remove('hidden');
    btnSolicitar.addEventListener('click', abrirSolicitud);
  }

  function construirQuery() {
    const params = new URLSearchParams({ page: paginaActual, limit: 10 });
    if (selectEstado.value) params.set('estado', selectEstado.value);
    return params.toString();
  }

  function accionesPorEstado(credito) {
    if (!puedeGestionar) return '';

    const botones = [];
    if (credito.estado === 'PENDIENTE') {
      botones.push(`<button class="btn-success btn-sm" data-accion="aprobar" data-id="${credito.id}">Aprobar</button>`);
      botones.push(`<button class="btn-danger btn-sm" data-accion="rechazar" data-id="${credito.id}">Rechazar</button>`);
    }
    if (credito.estado === 'APROBADA') {
      botones.push(`<button class="btn-success btn-sm" data-accion="desembolsar" data-id="${credito.id}">Desembolsar</button>`);
      botones.push(`<button class="btn-danger btn-sm" data-accion="cancelar" data-id="${credito.id}">Cancelar</button>`);
    }
    if (credito.estado === 'ACTIVA') {
      botones.push(`<button class="btn-danger btn-sm" data-accion="cancelar" data-id="${credito.id}">Cancelar</button>`);
    }
    if (credito.estado === 'PAGADA') {
      botones.push(`<button class="btn-secondary btn-sm" data-accion="finalizar" data-id="${credito.id}">Finalizar</button>`);
    }
    return botones.join(' ');
  }

  function renderFilas(creditos) {
    if (!creditos.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No se encontraron créditos</td></tr>';
      return;
    }

    tbody.innerHTML = creditos
      .map(
        (c) => `
        <tr>
          <td>${c.numeroFactura}</td>
          <td>${c.clienteNombre}</td>
          <td>${UI.badgeEstado(c.estado)}</td>
          <td>${UI.formatearMoneda(c.saldoPendiente)}</td>
          <td>${UI.formatearFecha(c.fechaSolicitud)}</td>
          <td>
            <button class="btn-secondary btn-sm" data-accion="cuotas" data-id="${c.id}">Ver cuotas</button>
            ${accionesPorEstado(c)}
          </td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/creditos?${construirQuery()}`);
      renderFilas(respuesta.data);
      renderPaginacion(paginacionEl, respuesta.meta, (nuevaPagina) => {
        paginaActual = nuevaPagina;
        cargar();
      });
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">${error.message}</td></tr>`;
    }
  }

  function abrirSolicitud() {
    UI.abrirModal({
      titulo: 'Solicitar crédito',
      contenidoHtml: `
        <form id="form-solicitud">
          <div class="form-field">
            <label for="s-venta-id">ID de la venta</label>
            <input id="s-venta-id" type="number" min="1" required />
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">Solicitar</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-solicitud').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');
          try {
            await Api.post('/creditos', { ventaId: Number(body.querySelector('#s-venta-id').value) });
            UI.exito('Crédito solicitado en estado PENDIENTE');
            UI.cerrarModal();
            cargar();
          } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
          }
        });
      }
    });
  }

  async function verCuotas(creditoId) {
    try {
      const respuesta = await Api.get(`/creditos/${creditoId}/cuotas`);
      const filas = respuesta.data
        .map(
          (c) => `
          <tr>
            <td>${c.numero}</td>
            <td>${UI.formatearFecha(c.fechaVencimiento)}</td>
            <td>${UI.formatearMoneda(c.valor)}</td>
            <td>${UI.formatearMoneda(c.saldo)}</td>
            <td>${UI.badgeEstado(c.estado)}</td>
          </tr>`
        )
        .join('');

      UI.abrirModal({
        titulo: 'Cuotas del crédito',
        contenidoHtml: `
          <div style="max-height: 400px; overflow-y: auto;">
            <table>
              <thead><tr><th>#</th><th>Vencimiento</th><th>Valor</th><th>Saldo</th><th>Estado</th></tr></thead>
              <tbody>${filas || '<tr><td colspan="5" class="empty-state">Sin cuotas generadas</td></tr>'}</tbody>
            </table>
          </div>
          <div class="modal__actions"><button class="btn-secondary" id="btn-cerrar-cuotas">Cerrar</button></div>
        `,
        onMontar: (body) => body.querySelector('#btn-cerrar-cuotas').addEventListener('click', UI.cerrarModal)
      });
    } catch (error) {
      UI.error(error.message);
    }
  }

  tbody.addEventListener('click', async (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;

    const id = boton.dataset.id;
    const accion = boton.dataset.accion;

    if (accion === 'cuotas') return verCuotas(id);

    const mensajesConfirmacion = {
      aprobar: '¿Aprobar este crédito?',
      rechazar: '¿Rechazar esta solicitud de crédito?',
      desembolsar: '¿Desembolsar este crédito? Se generarán todas las cuotas.',
      cancelar: '¿Cancelar este crédito?',
      finalizar: '¿Finalizar este crédito ya pagado?'
    };

    if (!UI.confirmar(mensajesConfirmacion[accion])) return;

    try {
      await Api.patch(`/creditos/${id}/${accion}`);
      UI.exito('Operación realizada correctamente');
      cargar();
    } catch (error) {
      UI.error(error.message);
    }
  });

  selectEstado.addEventListener('change', () => {
    paginaActual = 1;
    cargar();
  });

  cargar();
})();
