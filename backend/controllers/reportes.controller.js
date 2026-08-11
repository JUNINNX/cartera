const reportesService = require('../services/reportesService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

function extraerFiltros(query) {
  const filtros = {};
  if (query.clienteId) filtros.clienteId = Number(query.clienteId);
  if (query.usuarioId) filtros.usuarioId = Number(query.usuarioId);
  if (query.fechaDesde) filtros.fechaDesde = query.fechaDesde;
  if (query.fechaHasta) filtros.fechaHasta = query.fechaHasta;
  if (query.estado) filtros.estado = query.estado;
  return filtros;
}

const pagosJson = asyncHandler(async (req, res) => {
  const { pagos, resumen } = await reportesService.obtenerPagos(extraerFiltros(req.query));
  return respuestaExito(res, 200, pagos, resumen);
});

const pagosExcel = asyncHandler(async (req, res) => {
  const { pagos } = await reportesService.obtenerPagos(extraerFiltros(req.query));
  const workbook = reportesService.construirWorkbookPagos(pagos);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-pagos.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
});

const pagosPdf = asyncHandler(async (req, res) => {
  const { pagos, resumen } = await reportesService.obtenerPagos(extraerFiltros(req.query));
  const doc = reportesService.construirPdfPagos(pagos, resumen);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-pagos.pdf"');

  doc.pipe(res);
  doc.end();
});

module.exports = { pagosJson, pagosExcel, pagosPdf };
