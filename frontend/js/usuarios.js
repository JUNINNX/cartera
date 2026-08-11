(function () {
  Layout.render('usuarios.html');

  if (Api.getUsuario().rol !== 'ADMINISTRADOR') {
    document.querySelector('.content').innerHTML =
      '<div class="empty-state">No tienes permisos para ver esta sección.</div>';
    return;
  }

  let paginaActual = 1;
  let debounceTimer = null;

  const tbody = document.getElementById('tabla-usuarios');
  const paginacionEl = document.getElementById('paginacion');
  const inputBusqueda = document.getElementById('filtro-search');
  const selectEstado = document.getElementById('filtro-estado');

  document.getElementById('btn-nuevo').addEventListener('click', () => abrirFormulario());

  function construirQuery() {
    const params = new URLSearchParams({ page: paginaActual, limit: 10 });
    if (inputBusqueda.value.trim()) params.set('search', inputBusqueda.value.trim());
    if (selectEstado.value) params.set('activo', selectEstado.value);
    return params.toString();
  }

  function renderFilas(usuarios) {
    if (!usuarios.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No se encontraron usuarios</td></tr>';
      return;
    }

    tbody.innerHTML = usuarios
      .map(
        (u) => `
        <tr>
          <td>${u.documento}</td>
          <td>${u.nombreCompleto}</td>
          <td>${u.email}</td>
          <td>${u.rol}</td>
          <td>${UI.badgeEstado(u.activo ? 'ACTIVO' : 'INACTIVO')}</td>
          <td>
            <button class="btn-secondary btn-sm" data-accion="editar" data-id="${u.id}">Editar</button>
            <button class="btn-secondary btn-sm" data-accion="password" data-id="${u.id}">Contraseña</button>
            <button class="btn-secondary btn-sm" data-accion="${u.activo ? 'desactivar' : 'activar'}" data-id="${u.id}">
              ${u.activo ? 'Desactivar' : 'Activar'}
            </button>
            <button class="btn-danger btn-sm" data-accion="eliminar" data-id="${u.id}">Eliminar</button>
          </td>
        </tr>`
      )
      .join('');
  }

  async function cargar() {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Cargando...</td></tr>';
    try {
      const respuesta = await Api.get(`/usuarios?${construirQuery()}`);
      renderFilas(respuesta.data);
      renderPaginacion(paginacionEl, respuesta.meta, (nuevaPagina) => {
        paginaActual = nuevaPagina;
        cargar();
      });
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">${error.message}</td></tr>`;
    }
  }

  function abrirFormulario(usuario) {
    const esEdicion = Boolean(usuario);

    UI.abrirModal({
      titulo: esEdicion ? 'Editar usuario' : 'Nuevo usuario',
      contenidoHtml: `
        <form id="form-usuario">
          <div class="form-field">
            <label for="u-nombre">Nombre completo</label>
            <input id="u-nombre" required value="${usuario?.nombreCompleto || ''}" />
          </div>
          <div class="form-field">
            <label for="u-documento">Documento</label>
            <input id="u-documento" required value="${usuario?.documento || ''}" />
          </div>
          <div class="form-field">
            <label for="u-email">Correo</label>
            <input id="u-email" type="email" required value="${usuario?.email || ''}" />
          </div>
          ${
            esEdicion
              ? ''
              : `<div class="form-field">
                  <label for="u-password">Contraseña</label>
                  <input id="u-password" type="password" minlength="6" required />
                </div>`
          }
          <div class="form-field">
            <label for="u-rol">Rol</label>
            <select id="u-rol" required>
              <option value="ADMINISTRADOR" ${usuario?.rol === 'ADMINISTRADOR' ? 'selected' : ''}>Administrador</option>
              <option value="CONTABILIDAD" ${usuario?.rol === 'CONTABILIDAD' ? 'selected' : ''}>Contabilidad</option>
              <option value="CONSULTA" ${usuario?.rol === 'CONSULTA' ? 'selected' : ''}>Consulta</option>
            </select>
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">${esEdicion ? 'Guardar cambios' : 'Crear usuario'}</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-usuario').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');

          const datos = {
            nombreCompleto: body.querySelector('#u-nombre').value.trim(),
            documento: body.querySelector('#u-documento').value.trim(),
            email: body.querySelector('#u-email').value.trim(),
            rol: body.querySelector('#u-rol').value
          };
          if (!esEdicion) {
            datos.password = body.querySelector('#u-password').value;
          }

          try {
            if (esEdicion) {
              await Api.put(`/usuarios/${usuario.id}`, datos);
              UI.exito('Usuario actualizado');
            } else {
              await Api.post('/usuarios', datos);
              UI.exito('Usuario creado');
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

  function abrirCambioPassword(id) {
    UI.abrirModal({
      titulo: 'Cambiar contraseña',
      contenidoHtml: `
        <form id="form-password">
          <div class="form-field">
            <label for="nueva-password">Nueva contraseña</label>
            <input id="nueva-password" type="password" minlength="6" required />
          </div>
          <div id="form-error" class="error-text hidden"></div>
          <div class="modal__actions">
            <button type="button" class="btn-secondary" id="btn-cancelar">Cancelar</button>
            <button type="submit" class="btn-primary">Cambiar contraseña</button>
          </div>
        </form>
      `,
      onMontar: (body) => {
        body.querySelector('#btn-cancelar').addEventListener('click', UI.cerrarModal);
        body.querySelector('#form-password').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errorDiv = body.querySelector('#form-error');
          errorDiv.classList.add('hidden');
          try {
            await Api.patch(`/usuarios/${id}/password`, { password: body.querySelector('#nueva-password').value });
            UI.exito('Contraseña actualizada');
            UI.cerrarModal();
          } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
          }
        });
      }
    });
  }

  tbody.addEventListener('click', async (e) => {
    const boton = e.target.closest('button[data-accion]');
    if (!boton) return;

    const id = boton.dataset.id;
    const accion = boton.dataset.accion;

    if (accion === 'editar') {
      const respuesta = await Api.get(`/usuarios/${id}`);
      return abrirFormulario(respuesta.data);
    }

    if (accion === 'password') return abrirCambioPassword(id);

    if (accion === 'activar' || accion === 'desactivar') {
      try {
        await Api.patch(`/usuarios/${id}/${accion}`);
        UI.exito(`Usuario ${accion === 'activar' ? 'activado' : 'desactivado'}`);
        cargar();
      } catch (error) {
        UI.error(error.message);
      }
      return;
    }

    if (accion === 'eliminar') {
      if (!UI.confirmar('¿Eliminar este usuario? Esta acción no se puede deshacer.')) return;
      try {
        await Api.delete(`/usuarios/${id}`);
        UI.exito('Usuario eliminado');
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
