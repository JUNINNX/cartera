const { pool } = require('../config/db');
const { Cliente } = require('../models/Cliente');

const SELECT_BASE = `
  SELECT id, documento, nombre, telefono, correo, direccion, ciudad, estado, created_at, updated_at
  FROM clientes
`;

async function findById(id) {
  const result = await pool.query(`${SELECT_BASE} WHERE id = $1`, [id]);
  return result.rows.length ? new Cliente(result.rows[0]) : null;
}

async function findByDocumento(documento) {
  const result = await pool.query(`${SELECT_BASE} WHERE documento = $1`, [documento]);
  return result.rows.length ? new Cliente(result.rows[0]) : null;
}

async function findAll({ search, estado, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (search) {
    condiciones.push(`(nombre ILIKE $${i} OR documento ILIKE $${i} OR correo ILIKE $${i})`);
    valores.push(`%${search}%`);
    i++;
  }

  if (estado) {
    condiciones.push(`estado = $${i}`);
    valores.push(estado);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(`SELECT COUNT(*)::int AS total FROM clientes ${whereClause}`, valores);

  const dataResult = await pool.query(
    `${SELECT_BASE} ${whereClause} ORDER BY nombre ASC LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    clientes: dataResult.rows.map((row) => new Cliente(row))
  };
}

async function create({ documento, nombre, telefono, correo, direccion, ciudad }) {
  const result = await pool.query(
    `INSERT INTO clientes (documento, nombre, telefono, correo, direccion, ciudad)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [documento, nombre, telefono, correo, direccion, ciudad]
  );
  return findById(result.rows[0].id);
}

async function update(id, { documento, nombre, telefono, correo, direccion, ciudad }) {
  await pool.query(
    `UPDATE clientes
     SET documento = $1, nombre = $2, telefono = $3, correo = $4, direccion = $5, ciudad = $6
     WHERE id = $7`,
    [documento, nombre, telefono, correo, direccion, ciudad, id]
  );
  return findById(id);
}

async function setEstado(id, estado) {
  await pool.query('UPDATE clientes SET estado = $1 WHERE id = $2', [estado, id]);
  return findById(id);
}

async function deleteById(id) {
  const result = await pool.query('DELETE FROM clientes WHERE id = $1', [id]);
  return result.rowCount > 0;
}

async function historial(id) {
  const result = await pool.query(
    `SELECT
       v.id AS venta_id,
       v.numero_factura,
       v.fecha AS fecha_venta,
       v.valor_total,
       c.id AS credito_id,
       c.estado AS credito_estado,
       c.saldo_pendiente
     FROM ventas v
     LEFT JOIN creditos c ON c.venta_id = v.id
     WHERE v.cliente_id = $1
     ORDER BY v.fecha DESC`,
    [id]
  );
  return result.rows;
}

async function saldoPendiente(id) {
  const result = await pool.query(
    `SELECT COALESCE(SUM(c.saldo_pendiente), 0)::numeric AS saldo
     FROM creditos c
     INNER JOIN ventas v ON v.id = c.venta_id
     WHERE v.cliente_id = $1
       AND c.estado NOT IN ('RECHAZADA', 'CANCELADA', 'FINALIZADA')`,
    [id]
  );
  return Number(result.rows[0].saldo);
}

module.exports = {
  findById,
  findByDocumento,
  findAll,
  create,
  update,
  setEstado,
  deleteById,
  historial,
  saldoPendiente
};
