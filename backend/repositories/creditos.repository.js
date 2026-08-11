const { pool } = require('../config/db');
const { Credito } = require('../models/Credito');

const SELECT_BASE = `
  SELECT c.id, c.venta_id, c.estado, c.saldo_pendiente, c.fecha_solicitud,
         c.fecha_aprobacion, c.fecha_desembolso, c.usuario_aprobador_id,
         c.created_at, c.updated_at,
         v.numero_factura, v.cliente_id, cl.nombre AS cliente_nombre
  FROM creditos c
  INNER JOIN ventas v ON v.id = c.venta_id
  INNER JOIN clientes cl ON cl.id = v.cliente_id
`;

async function findById(id, client = pool, forUpdate = false) {
  const lock = forUpdate ? 'FOR UPDATE OF c' : '';
  const result = await client.query(`${SELECT_BASE} WHERE c.id = $1 ${lock}`, [id]);
  return result.rows.length ? new Credito(result.rows[0]) : null;
}

async function findByVentaId(ventaId, client = pool) {
  const result = await client.query(`${SELECT_BASE} WHERE c.venta_id = $1`, [ventaId]);
  return result.rows.length ? new Credito(result.rows[0]) : null;
}

async function findAll({ estado, clienteId, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (estado) {
    condiciones.push(`c.estado = $${i}`);
    valores.push(estado);
    i++;
  }

  if (clienteId) {
    condiciones.push(`v.cliente_id = $${i}`);
    valores.push(clienteId);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM creditos c
     INNER JOIN ventas v ON v.id = c.venta_id
     ${whereClause}`,
    valores
  );

  const dataResult = await pool.query(
    `${SELECT_BASE} ${whereClause} ORDER BY c.created_at DESC LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    creditos: dataResult.rows.map((row) => new Credito(row))
  };
}

async function create(ventaId, client = pool) {
  const result = await client.query(
    `INSERT INTO creditos (venta_id) VALUES ($1) RETURNING id`,
    [ventaId]
  );
  return findById(result.rows[0].id, client);
}

async function actualizarEstado(id, campos, client = pool) {
  const sets = [];
  const valores = [];
  let i = 1;

  const mapa = {
    estado: 'estado',
    fechaAprobacion: 'fecha_aprobacion',
    fechaDesembolso: 'fecha_desembolso',
    usuarioAprobadorId: 'usuario_aprobador_id',
    saldoPendiente: 'saldo_pendiente'
  };

  for (const [clave, columna] of Object.entries(mapa)) {
    if (campos[clave] !== undefined) {
      sets.push(`${columna} = $${i}`);
      valores.push(campos[clave]);
      i++;
    }
  }

  valores.push(id);

  await client.query(`UPDATE creditos SET ${sets.join(', ')} WHERE id = $${i}`, valores);
  return findById(id, client);
}

module.exports = { findById, findByVentaId, findAll, create, actualizarEstado };
