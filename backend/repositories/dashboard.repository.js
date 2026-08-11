const { pool } = require('../config/db');

async function contarClientesActivos() {
  const result = await pool.query(`SELECT COUNT(*)::int AS total FROM clientes WHERE estado = 'ACTIVO'`);
  return result.rows[0].total;
}

async function contarCreditosActivos() {
  const result = await pool.query(`SELECT COUNT(*)::int AS total FROM creditos WHERE estado = 'ACTIVA'`);
  return result.rows[0].total;
}

async function contarCreditosVencidos() {
  const result = await pool.query(
    `SELECT COUNT(DISTINCT c.id)::int AS total
     FROM creditos c
     INNER JOIN cuotas cu ON cu.credito_id = c.id
     WHERE c.estado = 'ACTIVA' AND cu.estado = 'VENCIDA'`
  );
  return result.rows[0].total;
}

async function carteraTotal() {
  const result = await pool.query(
    `SELECT COALESCE(SUM(saldo_pendiente), 0)::numeric AS total FROM creditos WHERE estado = 'ACTIVA'`
  );
  return Number(result.rows[0].total);
}

async function carteraVencida() {
  const result = await pool.query(
    `SELECT COALESCE(SUM(saldo), 0)::numeric AS total FROM cuotas WHERE estado = 'VENCIDA'`
  );
  return Number(result.rows[0].total);
}

async function pagosPorRango(fechaDesde) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS cantidad, COALESCE(SUM(valor), 0)::numeric AS total
     FROM pagos
     WHERE estado = 'REGISTRADO' AND fecha >= $1`,
    [fechaDesde]
  );
  return { cantidad: result.rows[0].cantidad, total: Number(result.rows[0].total) };
}

async function contarCreditosPagados() {
  const result = await pool.query(`SELECT COUNT(*)::int AS total FROM creditos WHERE estado IN ('PAGADA', 'FINALIZADA')`);
  return result.rows[0].total;
}

async function moraPromedio() {
  const result = await pool.query(
    `SELECT COALESCE(AVG(CURRENT_DATE - fecha_vencimiento), 0)::numeric AS promedio
     FROM cuotas
     WHERE estado = 'VENCIDA'`
  );
  return Math.round(Number(result.rows[0].promedio) * 10) / 10;
}

async function contarClientesEnMora() {
  const result = await pool.query(
    `SELECT COUNT(DISTINCT v.cliente_id)::int AS total
     FROM cuotas cu
     INNER JOIN creditos c ON c.id = cu.credito_id
     INNER JOIN ventas v ON v.id = c.venta_id
     WHERE cu.estado = 'VENCIDA'`
  );
  return result.rows[0].total;
}

async function proximosVencimientos(limite = 10) {
  const result = await pool.query(
    `SELECT cu.id, cu.numero, cu.fecha_vencimiento, cu.valor, cu.saldo,
            cl.nombre AS cliente_nombre
     FROM cuotas cu
     INNER JOIN creditos c ON c.id = cu.credito_id
     INNER JOIN ventas v ON v.id = c.venta_id
     INNER JOIN clientes cl ON cl.id = v.cliente_id
     WHERE cu.estado IN ('PENDIENTE', 'PARCIAL') AND cu.fecha_vencimiento >= CURRENT_DATE
     ORDER BY cu.fecha_vencimiento ASC
     LIMIT $1`,
    [limite]
  );
  return result.rows.map((row) => ({
    cuotaId: Number(row.id),
    numero: row.numero,
    fechaVencimiento: row.fecha_vencimiento,
    valor: Number(row.valor),
    saldo: Number(row.saldo),
    clienteNombre: row.cliente_nombre
  }));
}

async function contarCreditosPorVencerSemana() {
  const result = await pool.query(
    `SELECT COUNT(DISTINCT c.id)::int AS total
     FROM creditos c
     INNER JOIN cuotas cu ON cu.credito_id = c.id
     WHERE c.estado = 'ACTIVA'
       AND cu.estado IN ('PENDIENTE', 'PARCIAL')
       AND cu.fecha_vencimiento BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'`
  );
  return result.rows[0].total;
}

module.exports = {
  contarClientesActivos,
  contarCreditosActivos,
  contarCreditosVencidos,
  carteraTotal,
  carteraVencida,
  pagosPorRango,
  contarCreditosPagados,
  moraPromedio,
  contarClientesEnMora,
  proximosVencimientos,
  contarCreditosPorVencerSemana
};
