const { pool } = require('../config/db');
const { Venta } = require('../models/Venta');

const SELECT_BASE = `
  SELECT v.id, v.numero_factura, v.fecha, v.cliente_id, cl.nombre AS cliente_nombre,
         v.usuario_id, v.valor_total, v.cuota_inicial, v.saldo_financiado, v.numero_cuotas,
         v.interes, v.valor_cuota, v.primer_vencimiento, v.observaciones,
         v.created_at, v.updated_at
  FROM ventas v
  INNER JOIN clientes cl ON cl.id = v.cliente_id
`;

async function findById(id) {
  const result = await pool.query(`${SELECT_BASE} WHERE v.id = $1`, [id]);
  return result.rows.length ? new Venta(result.rows[0]) : null;
}

async function findByNumeroFactura(numeroFactura) {
  const result = await pool.query(`${SELECT_BASE} WHERE v.numero_factura = $1`, [numeroFactura]);
  return result.rows.length ? new Venta(result.rows[0]) : null;
}

async function findAll({ clienteId, fechaDesde, fechaHasta, search, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (clienteId) {
    condiciones.push(`v.cliente_id = $${i}`);
    valores.push(clienteId);
    i++;
  }

  if (fechaDesde) {
    condiciones.push(`v.fecha >= $${i}`);
    valores.push(fechaDesde);
    i++;
  }

  if (fechaHasta) {
    condiciones.push(`v.fecha <= $${i}`);
    valores.push(fechaHasta);
    i++;
  }

  if (search) {
    condiciones.push(`(v.numero_factura ILIKE $${i} OR cl.nombre ILIKE $${i})`);
    valores.push(`%${search}%`);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM ventas v INNER JOIN clientes cl ON cl.id = v.cliente_id ${whereClause}`,
    valores
  );

  const dataResult = await pool.query(
    `${SELECT_BASE} ${whereClause} ORDER BY v.fecha DESC, v.id DESC LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    ventas: dataResult.rows.map((row) => new Venta(row))
  };
}

async function create({
  numeroFactura,
  fecha,
  clienteId,
  usuarioId,
  valorTotal,
  cuotaInicial,
  saldoFinanciado,
  numeroCuotas,
  interes,
  valorCuota,
  primerVencimiento,
  observaciones
}) {
  const result = await pool.query(
    `INSERT INTO ventas
       (numero_factura, fecha, cliente_id, usuario_id, valor_total, cuota_inicial,
        saldo_financiado, numero_cuotas, interes, valor_cuota, primer_vencimiento, observaciones)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id`,
    [
      numeroFactura,
      fecha,
      clienteId,
      usuarioId,
      valorTotal,
      cuotaInicial,
      saldoFinanciado,
      numeroCuotas,
      interes,
      valorCuota,
      primerVencimiento,
      observaciones
    ]
  );
  return findById(result.rows[0].id);
}

module.exports = { findById, findByNumeroFactura, findAll, create };
