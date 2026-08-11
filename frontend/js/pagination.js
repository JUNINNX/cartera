function renderPaginacion(contenedor, meta, onCambiarPagina) {
  if (!meta || meta.total === 0) {
    contenedor.innerHTML = '';
    return;
  }

  const inicio = (meta.page - 1) * meta.limit + 1;
  const fin = Math.min(meta.page * meta.limit, meta.total);

  contenedor.innerHTML = `
    <span>Mostrando ${inicio}-${fin} de ${meta.total}</span>
    <div class="pagination__controls">
      <button class="btn-secondary btn-sm" id="pg-prev" ${meta.page <= 1 ? 'disabled' : ''}>Anterior</button>
      <span>Página ${meta.page} de ${meta.totalPages}</span>
      <button class="btn-secondary btn-sm" id="pg-next" ${meta.page >= meta.totalPages ? 'disabled' : ''}>Siguiente</button>
    </div>
  `;

  const btnPrev = contenedor.querySelector('#pg-prev');
  const btnNext = contenedor.querySelector('#pg-next');

  if (btnPrev) btnPrev.addEventListener('click', () => onCambiarPagina(meta.page - 1));
  if (btnNext) btnNext.addEventListener('click', () => onCambiarPagina(meta.page + 1));
}
