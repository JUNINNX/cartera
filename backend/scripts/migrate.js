require('dotenv').config();
const { pool } = require('../config/db');

const SENTENCIAS = [
  {
    nombre: 'idx_cuotas_credito_estado',
    sql: 'CREATE INDEX IF NOT EXISTS idx_cuotas_credito_estado ON cuotas (credito_id, estado)'
  },
  {
    nombre: 'idx_cuotas_estado_fecha_vencimiento',
    sql: 'CREATE INDEX IF NOT EXISTS idx_cuotas_estado_fecha_vencimiento ON cuotas (estado, fecha_vencimiento)'
  },
  {
    nombre: 'idx_pagos_cliente_fecha',
    sql: 'CREATE INDEX IF NOT EXISTS idx_pagos_cliente_fecha ON pagos (cliente_id, fecha DESC)'
  },
  {
    nombre: 'idx_pagos_estado_fecha',
    sql: 'CREATE INDEX IF NOT EXISTS idx_pagos_estado_fecha ON pagos (estado, fecha DESC)'
  },
  {
    nombre: 'idx_creditos_estado_venta',
    sql: 'CREATE INDEX IF NOT EXISTS idx_creditos_estado_venta ON creditos (estado, venta_id)'
  }
];

async function main() {
  console.log(`Aplicando ${SENTENCIAS.length} sentencia(s) de optimización...`);

  for (const { nombre, sql } of SENTENCIAS) {
    await pool.query(sql);
    console.log(`  OK  ${nombre}`);
  }

  console.log('Migración de optimizaciones completada.');
}

main()
  .catch((error) => {
    console.error('Error aplicando la migración:', error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    pool.end();
  });
