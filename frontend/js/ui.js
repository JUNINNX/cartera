const UI = (function () {
  function asegurarContenedorToast() {
    let contenedor = document.getElementById('toast-container');
    if (!contenedor) {
      contenedor = document.createElement('div');
      contenedor.id = 'toast-container';
      document.body.appendChild(contenedor);
    }
    return contenedor;
  }

  function toast(mensaje, tipo = 'info') {
    const contenedor = asegurarContenedorToast();
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.textContent = mensaje;
    contenedor.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  function exito(mensaje) {
    toast(mensaje, 'success');
  }

  function error(mensaje) {
    toast(mensaje, 'error');
  }

  function abrirModal({ titulo, contenidoHtml, onMontar }) {
    cerrarModal();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h2>${titulo}</h2>
        <div id="modal-body">${contenidoHtml}</div>
      </div>
    `;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cerrarModal();
    });

    document.body.appendChild(overlay);

    if (typeof onMontar === 'function') {
      onMontar(overlay.querySelector('#modal-body'));
    }
  }

  function cerrarModal() {
    const existente = document.getElementById('modal-overlay');
    if (existente) existente.remove();
  }

  function confirmar(mensaje) {
    return window.confirm(mensaje);
  }

  function formatearMoneda(valor) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(
      valor || 0
    );
  }

  function formatearFecha(fechaISO) {
    if (!fechaISO) return '-';
    return new Date(fechaISO).toISOString().slice(0, 10);
  }

  function badgeEstado(estado) {
    const mapaColores = {
      ACTIVO: 'green',
      ACTIVA: 'green',
      INACTIVO: 'gray',
      PENDIENTE: 'yellow',
      APROBADA: 'blue',
      RECHAZADA: 'red',
      DESEMBOLSADA: 'blue',
      PAGADA: 'green',
      FINALIZADA: 'gray',
      CANCELADA: 'red',
      VENCIDA: 'red',
      PARCIAL: 'yellow',
      REGISTRADO: 'green',
      ANULADO: 'red'
    };
    const color = mapaColores[estado] || 'gray';
    return `<span class="badge badge-${color}">${estado}</span>`;
  }

  return { toast, exito, error, abrirModal, cerrarModal, confirmar, formatearMoneda, formatearFecha, badgeEstado };
})();
