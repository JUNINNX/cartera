(function () {
  Layout.render('clientes.html');
  const puedeEscribir = ['ADMINISTRADOR', 'CONTABILIDAD'].includes(Api.getUsuario().rol);

  let paginaActual = 1;
  let debounceTimer = null;

  const tbody = document.getElementById('tabla-clientes');
  const paginacionEl = document.getElementById('paginacion');
  const inputBusqueda = document.getElementById('filtro-search');
  const selectEstado = document.getElementById('filtro-estado');
  const btnNuevo = document.getElementById('btn-nuevo');

  if (puedeEscribir) {
    btnNuevo.classList.remove('hidden');
    btnNuevo.addEventListener('click', () => abrirFormulario());
  }

  function construirQuery() {
    const params = new URLSearchParams({ page: paginaActual, limit: 10 });
    if (inputBusqueda.value.trim()) params.set('search', inputBusqueda.value.trim());
    if (selectEstado.value) params.set('estado', selectEstado.value);
    return params.toString();
  }

  function renderFilas(clientes) {
    if (!clientes.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No se encontraron clientes</td></tr>';
      return;
    }

    tbody.innerHTML = clientes
      .map(
        (c) => `
        <tr>
          <td>${c.documento}</td>
          <td>${c.nombre}</td>
          <td>${c.telefono || '-'}</td>
          <td>${c.ciudad || '-'}</td>
          <td>${UI.badgeEstado(c.estado)}</td>
          <td>
            <button class="btn-secondary btn-sm" data-accion="saldo" data-id="${c.id}">Saldo</button>
            ${
              puedeEscribir
                ? `
              <button class="btn-secondary btn-sm" data-accion="editar" data-id="${c.id}">Editar</button>
              <button class="btn-secondary btn-sm" data-accion="${c.estado === 'ACTIVO' ? 'desactivar' : 'activar'}" data-id="${c.id}">
                ${c.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
              </button>
              <button class="btn-danger btn-sm" data-accion="eliminar" data-id="${c.id}">Eliminar</button>
            `
                : ''
            }
          </td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/clientes?${construirQuery()}`);
      renderFilas(respuesta.data);
      renderPaginacion(paginacionEl, respuesta.meta, (nuevaPagina) => {
        paginaActual = nuevaPagina;
        cargar();
      });
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">${error.message}</td></tr>`;
    }
  }

  function abrirFormulario(cliente) {
    const esEdicion = Boolean(cliente);

    UI.abrirModal({
      titulo: esEdicion ? 'Editar cliente' : 'Nuevo cliente',
      contenidoHtml: `
        <form id="form-cliente">
          <div class="form-grid">
            <div class="form-field">
              <label for="c-documento">Documento</label>
              <input id="c-documento" required value="${cliente?.documento || ''}" />
            </div>
            <div class="form-field">
              <label for="c-nombre">Nombre</label>
              <input id="c-nombre" required value="${cliente?.nombre || ''}" />
            </div>
            <div class="form-field">
              <label for="c-telefono">Teléfono</label>
              <input id="c-telefono" value="${cliente?.telefono || ''}" />
            </div>
            <div class="form-field">
              <label for="c-correo">Correo</label>
              <input id="c-correo" type="email" value="${cliente?.correo || ''}" />
            </div>
            <div class="form-field">
              <label for="c-ciudad">Ciudad</label>
              <input id="c-ciudad" value="${cliente?.ciudad || ''}" />
            </div>
            <div class="form-field">
              <label for="c-direccion">Dirección</label>
              <input id="c-direccion" value="${cliente?.direccion || ''}" />
            </div>
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">${esEdicion ? 'Guardar cambios' : 'Crear cliente'}</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-cliente').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');

          const datos = {
            documento: body.querySelector('#c-documento').value.trim(),
            nombre: body.querySelector('#c-nombre').value.trim(),
            telefono: body.querySelector('#c-telefono').value.trim() || null,
            correo: body.querySelector('#c-correo').value.trim() || null,
            ciudad: body.querySelector('#c-ciudad').value.trim() || null,
            direccion: body.querySelector('#c-direccion').value.trim() || null
          };

          try {
            if (esEdicion) {
              await Api.put(`/clientes/${cliente.id}`, datos);
              UI.exito('Cliente actualizado');
            } else {
              await Api.post('/clientes', datos);
              UI.exito('Cliente creado');
            }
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

  async function mostrarSaldo(id) {
    try {
      const respuesta = await Api.get(`/clientes/${id}/saldo`);
      UI.abrirModal({
        titulo: 'Saldo pendiente',
        contenidoHtml: `<p style="font-size: 22px; font-weight: 700;">${UI.formatearMoneda(respuesta.data.saldoPendiente)}</p>
          <div class="modal__actions"><button class="btn-secondary" id="btn-cerrar-saldo">Cerrar</button></div>`,
        onMontar: (body) => body.querySelector('#btn-cerrar-saldo').addEventListener('click', UI.cerrarModal)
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

    if (accion === 'saldo') return mostrarSaldo(id);

    if (accion === 'editar') {
      const respuesta = await Api.get(`/clientes/${id}`);
      return abrirFormulario(respuesta.data);
    }

    if (accion === 'activar' || accion === 'desactivar') {
      try {
        await Api.patch(`/clientes/${id}/${accion}`);
        UI.exito(`Cliente ${accion === 'activar' ? 'activado' : 'desactivado'}`);
        cargar();
      } catch (error) {
        UI.error(error.message);
      }
      return;
    }

    if (accion === 'eliminar') {
      if (!UI.confirmar('¿Eliminar este cliente? Esta acción no se puede deshacer.')) return;
      try {
        await Api.delete(`/clientes/${id}`);
        UI.exito('Cliente eliminado');
        cargar();
      } catch (error) {
        UI.error(error.message);
      }
    }
  });

  inputBusqueda.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      paginaActual = 1;
      cargar();
    }, 350);
  });

  selectEstado.addEventListener('change', () => {
    paginaActual = 1;
    cargar();
  });

  cargar();
})();
