-- =====================================================================
-- Optimizaciones: índices compuestos para las consultas más frecuentes
-- Idempotente: seguro de correr varias veces (IF NOT EXISTS)
-- =====================================================================

CREATE INDEX IF NOT EXISTS idx_cuotas_credito_estado ON cuotas (credito_id, estado);

CREATE INDEX IF NOT EXISTS idx_cuotas_estado_fecha_vencimiento ON cuotas (estado, fecha_vencimiento);

CREATE INDEX IF NOT EXISTS idx_pagos_cliente_fecha ON pagos (cliente_id, fecha DESC);

CREATE INDEX IF NOT EXISTS idx_pagos_estado_fecha ON pagos (estado, fecha DESC);

CREATE INDEX IF NOT EXISTS idx_creditos_estado_venta ON creditos (estado, venta_id);
