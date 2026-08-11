const { pool } = require('../config/db');
const { Cuota } = require('../models/Cuota');

const SELECT_BASE = `
  SELECT id, credito_id, numero, fecha_vencimiento, valor, saldo, estado, created_at, updated_at
  FROM cuotas
`;

async function findById(id, client = pool, forUpdate = false) {
  const lock = forUpdate ? 'FOR UPDATE' : '';
  const result = await client.query(`${SELECT_BASE} WHERE id = $1 ${lock}`, [id]);
  return result.rows.length ? new Cuota(result.rows[0]) : null;
}

async function findByCreditoId(creditoId, client = pool) {
  const result = await client.query(`${SELECT_BASE} WHERE credito_id = $1 ORDER BY numero ASC`, [creditoId]);
  return result.rows.map((row) => new Cuota(row));
}

async function findAll({ estado, creditoId, clienteId, fechaDesde, fechaHasta, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  let joins = '';
  if (clienteId) {
    joins = 'INNER JOIN creditos cr ON cr.id = cu.credito_id INNER JOIN ventas v ON v.id = cr.venta_id';
    condiciones.push(`v.cliente_id = $${i}`);
    valores.push(clienteId);
    i++;
  }

  if (estado) {
    condiciones.push(`cu.estado = $${i}`);
    valores.push(estado);
    i++;
  }

  if (creditoId) {
    condiciones.push(`cu.credito_id = $${i}`);
    valores.push(creditoId);
    i++;
  }

  if (fechaDesde) {
    condiciones.push(`cu.fecha_vencimiento >= $${i}`);
    valores.push(fechaDesde);
    i++;
  }

  if (fechaHasta) {
    condiciones.push(`cu.fecha_vencimiento <= $${i}`);
    valores.push(fechaHasta);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM cuotas cu ${joins} ${whereClause}`,
    valores
  );

  const dataResult = await pool.query(
    `SELECT cu.id, cu.credito_id, cu.numero, cu.fecha_vencimiento, cu.valor, cu.saldo, cu.estado,
            cu.created_at, cu.updated_at
     FROM cuotas cu
     ${joins}
     ${whereClause}
     ORDER BY cu.fecha_vencimiento ASC
     LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    cuotas: dataResult.rows.map((row) => new Cuota(row))
  };
}

async function crearLote(creditoId, cuotas, client = pool) {
  const filas = [];
  for (const cuota of cuotas) {
    const result = await client.query(
      `INSERT INTO cuotas (credito_id, numero, fecha_vencimiento, valor, saldo, estado)
       VALUES ($1, $2, $3, $4, $4, 'PENDIENTE')
       RETURNING id, credito_id, numero, fecha_vencimiento, valor, saldo, estado, created_at, updated_at`,
      [creditoId, cuota.numero, cuota.fechaVencimiento, cuota.valor]
    );
    filas.push(new Cuota(result.rows[0]));
  }
  return filas;
}

async function actualizarSaldoEstado(id, { saldo, estado }, client = pool) {
  await client.query('UPDATE cuotas SET saldo = $1, estado = $2 WHERE id = $3', [saldo, estado, id]);
  return findById(id, client);
}

async function marcarVencidasHastaHoy(client = pool) {
  const result = await client.query(
    `UPDATE cuotas
     SET estado = 'VENCIDA'
     WHERE estado IN ('PENDIENTE', 'PARCIAL') AND fecha_vencimiento < CURRENT_DATE
     RETURNING id`
  );
  return result.rowCount;
}

module.exports = {
  findById,
  findByCreditoId,
  findAll,
  crearLote,
  actualizarSaldoEstado,
  marcarVencidasHastaHoy
};
