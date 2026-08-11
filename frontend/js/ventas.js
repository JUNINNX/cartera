(function () {
  Layout.render('ventas.html');
  const puedeEscribir = ['ADMINISTRADOR', 'CONTABILIDAD'].includes(Api.getUsuario().rol);

  let paginaActual = 1;
  let debounceTimer = null;

  const tbody = document.getElementById('tabla-ventas');
  const paginacionEl = document.getElementById('paginacion');
  const inputBusqueda = document.getElementById('filtro-search');
  const btnNuevo = document.getElementById('btn-nuevo');

  if (puedeEscribir) {
    btnNuevo.classList.remove('hidden');
    btnNuevo.addEventListener('click', abrirFormulario);
  }

  function construirQuery() {
    const params = new URLSearchParams({ page: paginaActual, limit: 10 });
    if (inputBusqueda.value.trim()) params.set('search', inputBusqueda.value.trim());
    return params.toString();
  }

  function renderFilas(ventas) {
    if (!ventas.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No se encontraron ventas</td></tr>';
      return;
    }

    tbody.innerHTML = ventas
      .map(
        (v) => `
        <tr>
          <td>${v.numeroFactura}</td>
          <td>${UI.formatearFecha(v.fecha)}</td>
          <td>${v.clienteNombre}</td>
          <td>${UI.formatearMoneda(v.valorTotal)}</td>
          <td>${UI.formatearMoneda(v.saldoFinanciado)}</td>
          <td>${v.numeroCuotas}</td>
          <td>${UI.formatearMoneda(v.valorCuota)}</td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/ventas?${construirQuery()}`);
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
      titulo: 'Nueva venta',
      contenidoHtml: `
        <form id="form-venta">
          <div class="form-grid">
            <div class="form-field">
              <label for="v-factura">N° Factura</label>
              <input id="v-factura" required />
            </div>
            <div class="form-field">
              <label for="v-cliente">ID Cliente</label>
              <input id="v-cliente" type="number" min="1" required />
            </div>
            <div class="form-field">
              <label for="v-valor-total">Valor total</label>
              <input id="v-valor-total" type="number" min="1" step="0.01" required />
            </div>
            <div class="form-field">
              <label for="v-cuota-inicial">Cuota inicial</label>
              <input id="v-cuota-inicial" type="number" min="0" step="0.01" value="0" />
            </div>
            <div class="form-field">
              <label for="v-num-cuotas">N° de cuotas</label>
              <input id="v-num-cuotas" type="number" min="1" required />
            </div>
            <div class="form-field">
              <label for="v-interes">Interés (%)</label>
              <input id="v-interes" type="number" min="0" step="0.01" value="0" />
            </div>
            <div class="form-field">
              <label for="v-primer-vencimiento">Primer vencimiento</label>
              <input id="v-primer-vencimiento" type="date" required />
            </div>
          </div>
          <div class="form-field">
            <label for="v-observaciones">Observaciones</label>
            <textarea id="v-observaciones" rows="2"></textarea>
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">Registrar venta</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-venta').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');

          const datos = {
            numeroFactura: body.querySelector('#v-factura').value.trim(),
            clienteId: Number(body.querySelector('#v-cliente').value),
            valorTotal: Number(body.querySelector('#v-valor-total').value),
            cuotaInicial: Number(body.querySelector('#v-cuota-inicial').value) || 0,
            numeroCuotas: Number(body.querySelector('#v-num-cuotas').value),
            interes: Number(body.querySelector('#v-interes').value) || 0,
            primerVencimiento: body.querySelector('#v-primer-vencimiento').value,
            observaciones: body.querySelector('#v-observaciones').value.trim() || null
          };

          try {
            await Api.post('/ventas', datos);
            UI.exito('Venta registrada. Ahora puedes solicitar el crédito desde la sección Créditos.');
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

  inputBusqueda.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      paginaActual = 1;
      cargar();
    }, 350);
  });

  cargar();
})();
