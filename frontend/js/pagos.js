(function () {
  Layout.render('pagos.html');
  const rol = Api.getUsuario().rol;
  const puedeRegistrar = ['ADMINISTRADOR', 'CONTABILIDAD'].includes(rol);
  const puedeAnular = rol === 'ADMINISTRADOR';

  let paginaActual = 1;

  const tbody = document.getElementById('tabla-pagos');
  const paginacionEl = document.getElementById('paginacion');
  const selectEstado = document.getElementById('filtro-estado');
  const inputFechaDesde = document.getElementById('filtro-fecha-desde');
  const inputFechaHasta = document.getElementById('filtro-fecha-hasta');
  const btnNuevo = document.getElementById('btn-nuevo');

  if (puedeRegistrar) {
    btnNuevo.classList.remove('hidden');
    btnNuevo.addEventListener('click', abrirFormulario);
  }

  function construirQuery() {
    const params = new URLSearchParams({ page: paginaActual, limit: 10 });
    if (selectEstado.value) params.set('estado', selectEstado.value);
    if (inputFechaDesde.value) params.set('fechaDesde', inputFechaDesde.value);
    if (inputFechaHasta.value) params.set('fechaHasta', inputFechaHasta.value);
    return params.toString();
  }

  function renderFilas(pagos) {
    if (!pagos.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No se encontraron pagos</td></tr>';
      return;
    }

    tbody.innerHTML = pagos
      .map(
        (p) => `
        <tr>
          <td>${UI.formatearFecha(p.fecha)}</td>
          <td>${p.clienteNombre}</td>
          <td>${p.cuotaId}</td>
          <td>${UI.formatearMoneda(p.valor)}</td>
          <td>${p.metodo}</td>
          <td>${UI.badgeEstado(p.estado)}</td>
          <td>
            ${
              puedeAnular && p.estado === 'REGISTRADO'
                ? `<button class="btn-danger btn-sm" data-accion="anular" data-id="${p.id}">Anular</button>`
                : '-'
            }
          </td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/pagos?${construirQuery()}`);
      renderFilas(respuesta.data);
      renderPaginacion(paginacionEl, respuesta.meta, (nuevaPagina) => {
        paginaActual = nuevaPagina;
        cargar();
      });
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">${error.message}</td></tr>`;
    }
  }

  function abrirFormulario() {
    UI.abrirModal({
      titulo: 'Registrar pago',
      contenidoHtml: `
        <form id="form-pago">
          <div class="form-field">
            <label for="p-cuota-id">ID de la cuota</label>
            <input id="p-cuota-id" type="number" min="1" required />
          </div>
          <div class="form-field">
            <label for="p-valor">Valor a pagar</label>
            <input id="p-valor" type="number" min="0.01" step="0.01" required />
          </div>
          <div class="form-field">
            <label for="p-metodo">Método de pago</label>
            <select id="p-metodo" required>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="CHEQUE">Cheque</option>
              <option value="OTRO">Otro</option>
            </select>
          </div>
          <div class="form-field">
            <label for="p-observaciones">Observaciones</label>
            <textarea id="p-observaciones" rows="2"></textarea>
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">Registrar pago</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-pago').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');

          const datos = {
            cuotaId: Number(body.querySelector('#p-cuota-id').value),
            valor: Number(body.querySelector('#p-valor').value),
            metodo: body.querySelector('#p-metodo').value,
            observaciones: body.querySelector('#p-observaciones').value.trim() || null
          };

          try {
            await Api.post('/pagos', datos);
            UI.exito('Pago registrado correctamente');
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

  tbody.addEventListener('click', async (e) => {
    const boton = e.target.closest('button[data-accion="anular"]');
    if (!boton) return;

    if (!UI.confirmar('¿Anular este pago? Se revertirá el saldo de la cuota y del crédito.')) return;

    try {
      await Api.patch(`/pagos/${boton.dataset.id}/anular`);
      UI.exito('Pago anulado');
      cargar();
    } catch (error) {
      UI.error(error.message);
    }
  });

  [selectEstado, inputFechaDesde, inputFechaHasta].forEach((el) =>
    el.addEventListener('change', () => {
      paginaActual = 1;
      cargar();
    })
  );

  cargar();
})();
