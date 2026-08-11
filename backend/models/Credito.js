class Credito {
  constructor(row) {
    this.id = Number(row.id);
    this.ventaId = Number(row.venta_id);
    this.numeroFactura = row.numero_factura || null;
    this.clienteId = row.cliente_id !== undefined ? Number(row.cliente_id) : null;
    this.clienteNombre = row.cliente_nombre || null;
    this.estado = row.estado;
    this.saldoPendiente = Number(row.saldo_pendiente);
    this.fechaSolicitud = row.fecha_solicitud;
    this.fechaAprobacion = row.fecha_aprobacion;
    this.fechaDesembolso = row.fecha_desembolso;
    this.usuarioAprobadorId = row.usuario_aprobador_id !== null ? Number(row.usuario_aprobador_id) : null;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      ventaId: this.ventaId,
      numeroFactura: this.numeroFactura,
      clienteId: this.clienteId,
      clienteNombre: this.clienteNombre,
      estado: this.estado,
      saldoPendiente: this.saldoPendiente,
      fechaSolicitud: this.fechaSolicitud,
      fechaAprobacion: this.fechaAprobacion,
      fechaDesembolso: this.fechaDesembolso,
      usuarioAprobadorId: this.usuarioAprobadorId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Credito };
