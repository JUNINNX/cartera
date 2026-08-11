class Pago {
  constructor(row) {
    this.id = Number(row.id);
    this.creditoId = Number(row.credito_id);
    this.cuotaId = Number(row.cuota_id);
    this.clienteId = Number(row.cliente_id);
    this.clienteNombre = row.cliente_nombre || null;
    this.usuarioId = Number(row.usuario_id);
    this.fecha = row.fecha;
    this.valor = Number(row.valor);
    this.metodo = row.metodo;
    this.estado = row.estado;
    this.observaciones = row.observaciones;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      creditoId: this.creditoId,
      cuotaId: this.cuotaId,
      clienteId: this.clienteId,
      clienteNombre: this.clienteNombre,
      usuarioId: this.usuarioId,
      fecha: this.fecha,
      valor: this.valor,
      metodo: this.metodo,
      estado: this.estado,
      observaciones: this.observaciones,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Pago };
