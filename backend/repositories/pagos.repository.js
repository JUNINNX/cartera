const { pool } = require('../config/db');
const { Pago } = require('../models/Pago');

const SELECT_BASE = `
  SELECT p.id, p.credito_id, p.cuota_id, p.cliente_id, cl.nombre AS cliente_nombre,
         p.usuario_id, p.fecha, p.valor, p.metodo, p.estado, p.observaciones,
         p.created_at, p.updated_at
  FROM pagos p
  INNER JOIN clientes cl ON cl.id = p.cliente_id
`;

async function findById(id, client = pool) {
  const result = await client.query(`${SELECT_BASE} WHERE p.id = $1`, [id]);
  return result.rows.length ? new Pago(result.rows[0]) : null;
}

async function findAll({ creditoId, cuotaId, clienteId, estado, fechaDesde, fechaHasta, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (creditoId) {
    condiciones.push(`p.credito_id = $${i}`);
    valores.push(creditoId);
    i++;
  }
  if (cuotaId) {
    condiciones.push(`p.cuota_id = $${i}`);
    valores.push(cuotaId);
    i++;
  }
  if (clienteId) {
    condiciones.push(`p.cliente_id = $${i}`);
    valores.push(clienteId);
    i++;
  }
  if (estado) {
    condiciones.push(`p.estado = $${i}`);
    valores.push(estado);
    i++;
  }
  if (fechaDesde) {
    condiciones.push(`p.fecha >= $${i}`);
    valores.push(fechaDesde);
    i++;
  }
  if (fechaHasta) {
    condiciones.push(`p.fecha <= $${i}`);
    valores.push(fechaHasta);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM pagos p ${whereClause}`,
    valores
  );

  const dataResult = await pool.query(
    `${SELECT_BASE} ${whereClause} ORDER BY p.fecha DESC, p.id DESC LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    pagos: dataResult.rows.map((row) => new Pago(row))
  };
}

async function create({ creditoId, cuotaId, clienteId, usuarioId, valor, metodo, observaciones }, client = pool) {
  const result = await client.query(
    `INSERT INTO pagos (credito_id, cuota_id, cliente_id, usuario_id, valor, metodo, observaciones)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [creditoId, cuotaId, clienteId, usuarioId, valor, metodo, observaciones]
  );
  return findById(result.rows[0].id, client);
}

async function setEstado(id, estado, client = pool) {
  await client.query('UPDATE pagos SET estado = $1 WHERE id = $2', [estado, id]);
  return findById(id, client);
}

module.exports = { findById, findAll, create, setEstado };
