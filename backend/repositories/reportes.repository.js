const { pool } = require('../config/db');

async function findPagos({ clienteId, usuarioId, fechaDesde, fechaHasta, estado }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (clienteId) {
    condiciones.push(`p.cliente_id = $${i}`);
    valores.push(clienteId);
    i++;
  }
  if (usuarioId) {
    condiciones.push(`p.usuario_id = $${i}`);
    valores.push(usuarioId);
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
  if (estado) {
    condiciones.push(`p.estado = $${i}`);
    valores.push(estado);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const result = await pool.query(
    `SELECT
       p.id, p.fecha, p.valor, p.metodo, p.estado, p.observaciones,
       cl.id AS cliente_id, cl.nombre AS cliente_nombre, cl.documento AS cliente_documento,
       u.id AS usuario_id, u.nombre_completo AS usuario_nombre,
       cu.numero AS cuota_numero,
       c.id AS credito_id, c.estado AS credito_estado
     FROM pagos p
     INNER JOIN clientes cl ON cl.id = p.cliente_id
     INNER JOIN usuarios u ON u.id = p.usuario_id
     INNER JOIN cuotas cu ON cu.id = p.cuota_id
     INNER JOIN creditos c ON c.id = p.credito_id
     ${whereClause}
     ORDER BY p.fecha DESC, p.id DESC`,
    valores
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    fecha: row.fecha,
    valor: Number(row.valor),
    metodo: row.metodo,
    estado: row.estado,
    observaciones: row.observaciones,
    clienteId: Number(row.cliente_id),
    clienteNombre: row.cliente_nombre,
    clienteDocumento: row.cliente_documento,
    usuarioId: Number(row.usuario_id),
    usuarioNombre: row.usuario_nombre,
    cuotaNumero: row.cuota_numero,
    creditoId: Number(row.credito_id),
    creditoEstado: row.credito_estado
  }));
}

module.exports = { findPagos };
