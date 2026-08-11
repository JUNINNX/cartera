const Layout = (function () {
  const ITEMS_MENU = [
    { href: 'dashboard.html', label: 'Dashboard', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'clientes.html', label: 'Clientes', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'ventas.html', label: 'Ventas', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'creditos.html', label: 'Créditos', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'pagos.html', label: 'Pagos', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'reportes.html', label: 'Reportes', roles: ['ADMINISTRADOR', 'CONTABILIDAD', 'CONSULTA'] },
    { href: 'usuarios.html', label: 'Usuarios', roles: ['ADMINISTRADOR'] }
  ];

  function protegerSesion() {
    if (!Api.getToken()) {
      location.href = 'index.html';
      return null;
    }
    return Api.getUsuario();
  }

  function render(paginaActual) {
    const usuario = protegerSesion();
    if (!usuario) return;

    const nav = ITEMS_MENU.filter((item) => item.roles.includes(usuario.rol))
      .map(
        (item) =>
          `<a href="${item.href}" class="${item.href === paginaActual ? 'active' : ''}">${item.label}</a>`
      )
      .join('');

    const app = document.getElementById('app');
    app.insertAdjacentHTML(
      'afterbegin',
      `
      <aside class="sidebar">
        <div class="sidebar__brand">Sistema de Cartera</div>
        <nav class="sidebar__nav">${nav}</nav>
        <div class="sidebar__footer">
          <div>${usuario.nombreCompleto}</div>
          <div class="text-muted">${usuario.rol}</div>
          <button class="btn-secondary" id="btn-logout">Cerrar sesión</button>
        </div>
      </aside>
      `
    );

    document.getElementById('btn-logout').addEventListener('click', () => {
      Api.limpiarSesion();
      location.href = 'index.html';
    });
  }

  return { render, protegerSesion };
})();
