const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const reportesRepository = require('../repositories/reportes.repository');

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function formatearFecha(fecha) {
  return new Date(fecha).toISOString().slice(0, 10);
}

async function obtenerPagos(filtros) {
  const pagos = await reportesRepository.findPagos(filtros);
  const resumen = {
    cantidad: pagos.length,
    totalValor: redondear(pagos.reduce((acc, p) => acc + p.valor, 0))
  };
  return { pagos, resumen };
}

function construirWorkbookPagos(pagos) {
  const workbook = new ExcelJS.Workbook();
  const hoja = workbook.addWorksheet('Pagos');

  hoja.columns = [
    { header: 'ID', key: 'id', width: 8 },
    { header: 'Fecha', key: 'fecha', width: 14 },
    { header: 'Cliente', key: 'clienteNombre', width: 28 },
    { header: 'Documento', key: 'clienteDocumento', width: 16 },
    { header: 'Cuota #', key: 'cuotaNumero', width: 10 },
    { header: 'Valor', key: 'valor', width: 14 },
    { header: 'Método', key: 'metodo', width: 16 },
    { header: 'Estado', key: 'estado', width: 12 },
    { header: 'Usuario', key: 'usuarioNombre', width: 22 }
  ];
  hoja.getRow(1).font = { bold: true };

  pagos.forEach((p) => {
    hoja.addRow({
      id: p.id,
      fecha: formatearFecha(p.fecha),
      clienteNombre: p.clienteNombre,
      clienteDocumento: p.clienteDocumento,
      cuotaNumero: p.cuotaNumero,
      valor: p.valor,
      metodo: p.metodo,
      estado: p.estado,
      usuarioNombre: p.usuarioNombre
    });
  });

  hoja.getColumn('valor').numFmt = '#,##0.00';

  return workbook;
}

function construirPdfPagos(pagos, resumen) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  const columnas = [
    { label: 'Fecha', width: 65 },
    { label: 'Cliente', width: 140 },
    { label: 'Cuota', width: 40 },
    { label: 'Valor', width: 80 },
    { label: 'Método', width: 80 },
    { label: 'Estado', width: 70 }
  ];

  doc.fontSize(16).text('Reporte de Pagos', { align: 'center' });
  doc.moveDown(0.5);
  doc
    .fontSize(10)
    .text(`Cantidad de pagos: ${resumen.cantidad}   Total: $${resumen.totalValor.toLocaleString('es-CO')}`);
  doc.moveDown();

  let y = doc.y;
  const xInicial = doc.page.margins.left;

  function dibujarEncabezado() {
    let x = xInicial;
    doc.font('Helvetica-Bold').fontSize(9);
    columnas.forEach((col) => {
      doc.text(col.label, x, y, { width: col.width });
      x += col.width;
    });
    doc.font('Helvetica').fontSize(9);
    y += 16;
  }

  dibujarEncabezado();

  pagos.forEach((p) => {
    if (y > doc.page.height - doc.page.margins.bottom - 20) {
      doc.addPage();
      y = doc.page.margins.top;
      dibujarEncabezado();
    }

    let x = xInicial;
    const fila = [
      formatearFecha(p.fecha),
      p.clienteNombre,
      String(p.cuotaNumero),
      `$${p.valor.toLocaleString('es-CO')}`,
      p.metodo,
      p.estado
    ];
    fila.forEach((valor, idx) => {
      doc.text(valor, x, y, { width: columnas[idx].width });
      x += columnas[idx].width;
    });
    y += 14;
  });

  return doc;
}

module.exports = { obtenerPagos, construirWorkbookPagos, construirPdfPagos };
