-- =====================================================================
-- Seed inicial: roles del sistema
-- =====================================================================

BEGIN;

INSERT INTO roles (nombre, descripcion) VALUES
  ('ADMINISTRADOR', 'Acceso total al sistema'),
  ('CONTABILIDAD', 'Acceso a clientes, ventas, creditos, pagos y reportes'),
  ('CONSULTA', 'Acceso de solo lectura')
ON CONFLICT (nombre) DO NOTHING;

COMMIT;
