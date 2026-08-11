-- =====================================================================
-- Sistema de Cartera y Control de Pagos - Schema PostgreSQL
-- =====================================================================

BEGIN;

-- =====================================================================
-- Función genérica para actualizar updated_at automáticamente
-- =====================================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================================
-- Tabla: roles
-- =====================================================================
CREATE TABLE roles (
  id          BIGSERIAL PRIMARY KEY,
  nombre      VARCHAR(50) NOT NULL,
  descripcion VARCHAR(255),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_roles_nombre UNIQUE (nombre)
);

CREATE TRIGGER trg_roles_updated_at
BEFORE UPDATE ON roles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: usuarios
-- =====================================================================
CREATE TABLE usuarios (
  id             BIGSERIAL PRIMARY KEY,
  nombre_completo VARCHAR(150) NOT NULL,
  documento      VARCHAR(30) NOT NULL,
  email          VARCHAR(150) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  rol_id         BIGINT NOT NULL,
  activo         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_usuarios_documento UNIQUE (documento),
  CONSTRAINT uq_usuarios_email UNIQUE (email),
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (rol_id)
    REFERENCES roles (id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX idx_usuarios_rol_id ON usuarios (rol_id);
CREATE INDEX idx_usuarios_activo ON usuarios (activo);

CREATE TRIGGER trg_usuarios_updated_at
BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: clientes
-- =====================================================================
CREATE TABLE clientes (
  id          BIGSERIAL PRIMARY KEY,
  documento   VARCHAR(30) NOT NULL,
  nombre      VARCHAR(150) NOT NULL,
  telefono    VARCHAR(30),
  correo      VARCHAR(150),
  direccion   VARCHAR(255),
  ciudad      VARCHAR(100),
  estado      VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_clientes_documento UNIQUE (documento),
  CONSTRAINT chk_clientes_estado CHECK (estado IN ('ACTIVO', 'INACTIVO'))
);

CREATE INDEX idx_clientes_estado ON clientes (estado);
CREATE INDEX idx_clientes_nombre ON clientes (nombre);

CREATE TRIGGER trg_clientes_updated_at
BEFORE UPDATE ON clientes
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: ventas
-- =====================================================================
CREATE TABLE ventas (
  id                  BIGSERIAL PRIMARY KEY,
  numero_factura      VARCHAR(30) NOT NULL,
  fecha               DATE NOT NULL DEFAULT CURRENT_DATE,
  cliente_id          BIGINT NOT NULL,
  usuario_id          BIGINT NOT NULL,
  valor_total         NUMERIC(14,2) NOT NULL,
  cuota_inicial       NUMERIC(14,2) NOT NULL DEFAULT 0,
  saldo_financiado     NUMERIC(14,2) NOT NULL,
  numero_cuotas       INTEGER NOT NULL,
  interes             NUMERIC(6,3) NOT NULL DEFAULT 0,
  valor_cuota         NUMERIC(14,2) NOT NULL,
  primer_vencimiento  DATE NOT NULL,
  observaciones       TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_ventas_numero_factura UNIQUE (numero_factura),
  CONSTRAINT fk_ventas_cliente FOREIGN KEY (cliente_id)
    REFERENCES clientes (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ventas_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_ventas_valor_total CHECK (valor_total > 0),
  CONSTRAINT chk_ventas_cuota_inicial CHECK (cuota_inicial >= 0),
  CONSTRAINT chk_ventas_saldo_financiado CHECK (saldo_financiado >= 0),
  CONSTRAINT chk_ventas_numero_cuotas CHECK (numero_cuotas > 0),
  CONSTRAINT chk_ventas_interes CHECK (interes >= 0),
  CONSTRAINT chk_ventas_valor_cuota CHECK (valor_cuota > 0)
);

CREATE INDEX idx_ventas_cliente_id ON ventas (cliente_id);
CREATE INDEX idx_ventas_usuario_id ON ventas (usuario_id);
CREATE INDEX idx_ventas_fecha ON ventas (fecha);

CREATE TRIGGER trg_ventas_updated_at
BEFORE UPDATE ON ventas
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: creditos
-- =====================================================================
CREATE TABLE creditos (
  id                    BIGSERIAL PRIMARY KEY,
  venta_id              BIGINT NOT NULL,
  estado                VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
  saldo_pendiente       NUMERIC(14,2) NOT NULL DEFAULT 0,
  fecha_solicitud       DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_aprobacion      DATE,
  fecha_desembolso      DATE,
  usuario_aprobador_id  BIGINT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_creditos_venta_id UNIQUE (venta_id),
  CONSTRAINT fk_creditos_venta FOREIGN KEY (venta_id)
    REFERENCES ventas (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_creditos_usuario_aprobador FOREIGN KEY (usuario_aprobador_id)
    REFERENCES usuarios (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_creditos_estado CHECK (
    estado IN ('PENDIENTE', 'APROBADA', 'RECHAZADA', 'DESEMBOLSADA', 'ACTIVA', 'PAGADA', 'FINALIZADA', 'CANCELADA')
  ),
  CONSTRAINT chk_creditos_saldo_pendiente CHECK (saldo_pendiente >= 0)
);

CREATE INDEX idx_creditos_estado ON creditos (estado);
CREATE INDEX idx_creditos_usuario_aprobador_id ON creditos (usuario_aprobador_id);

CREATE TRIGGER trg_creditos_updated_at
BEFORE UPDATE ON creditos
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: cuotas
-- =====================================================================
CREATE TABLE cuotas (
  id                 BIGSERIAL PRIMARY KEY,
  credito_id         BIGINT NOT NULL,
  numero             INTEGER NOT NULL,
  fecha_vencimiento  DATE NOT NULL,
  valor              NUMERIC(14,2) NOT NULL,
  saldo              NUMERIC(14,2) NOT NULL,
  estado             VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_cuotas_credito_numero UNIQUE (credito_id, numero),
  CONSTRAINT fk_cuotas_credito FOREIGN KEY (credito_id)
    REFERENCES creditos (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_cuotas_numero CHECK (numero > 0),
  CONSTRAINT chk_cuotas_valor CHECK (valor > 0),
  CONSTRAINT chk_cuotas_saldo CHECK (saldo >= 0),
  CONSTRAINT chk_cuotas_estado CHECK (estado IN ('PENDIENTE', 'PAGADA', 'VENCIDA', 'PARCIAL'))
);

CREATE INDEX idx_cuotas_credito_id ON cuotas (credito_id);
CREATE INDEX idx_cuotas_estado ON cuotas (estado);
CREATE INDEX idx_cuotas_fecha_vencimiento ON cuotas (fecha_vencimiento);

CREATE TRIGGER trg_cuotas_updated_at
BEFORE UPDATE ON cuotas
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: pagos
-- =====================================================================
CREATE TABLE pagos (
  id             BIGSERIAL PRIMARY KEY,
  credito_id     BIGINT NOT NULL,
  cuota_id       BIGINT NOT NULL,
  cliente_id     BIGINT NOT NULL,
  usuario_id     BIGINT NOT NULL,
  fecha          DATE NOT NULL DEFAULT CURRENT_DATE,
  valor          NUMERIC(14,2) NOT NULL,
  metodo         VARCHAR(30) NOT NULL,
  estado         VARCHAR(20) NOT NULL DEFAULT 'REGISTRADO',
  observaciones  TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_pagos_credito FOREIGN KEY (credito_id)
    REFERENCES creditos (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pagos_cuota FOREIGN KEY (cuota_id)
    REFERENCES cuotas (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pagos_cliente FOREIGN KEY (cliente_id)
    REFERENCES clientes (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pagos_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_pagos_valor CHECK (valor > 0),
  CONSTRAINT chk_pagos_metodo CHECK (metodo IN ('EFECTIVO', 'TRANSFERENCIA', 'TARJETA', 'CHEQUE', 'OTRO')),
  CONSTRAINT chk_pagos_estado CHECK (estado IN ('REGISTRADO', 'ANULADO'))
);

CREATE INDEX idx_pagos_credito_id ON pagos (credito_id);
CREATE INDEX idx_pagos_cuota_id ON pagos (cuota_id);
CREATE INDEX idx_pagos_cliente_id ON pagos (cliente_id);
CREATE INDEX idx_pagos_usuario_id ON pagos (usuario_id);
CREATE INDEX idx_pagos_fecha ON pagos (fecha);
CREATE INDEX idx_pagos_estado ON pagos (estado);

CREATE TRIGGER trg_pagos_updated_at
BEFORE UPDATE ON pagos
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =====================================================================
-- Tabla: auditoria (inmutable, sin updated_at)
-- =====================================================================
CREATE TABLE auditoria (
  id                  BIGSERIAL PRIMARY KEY,
  usuario_id          BIGINT,
  accion              VARCHAR(20) NOT NULL,
  tabla               VARCHAR(50) NOT NULL,
  registro_id         BIGINT,
  valores_anteriores  JSONB,
  valores_nuevos      JSONB,
  ip                  VARCHAR(45),
  navegador           VARCHAR(255),
  sistema_operativo   VARCHAR(100),
  endpoint            VARCHAR(255),
  metodo_http         VARCHAR(10),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_auditoria_accion CHECK (accion IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'))
);

CREATE INDEX idx_auditoria_usuario_id ON auditoria (usuario_id);
CREATE INDEX idx_auditoria_tabla_registro ON auditoria (tabla, registro_id);
CREATE INDEX idx_auditoria_created_at ON auditoria (created_at);

COMMIT;
