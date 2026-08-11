class Cuota {
  constructor(row) {
    this.id = Number(row.id);
    this.creditoId = Number(row.credito_id);
    this.numero = row.numero;
    this.fechaVencimiento = row.fecha_vencimiento;
    this.valor = Number(row.valor);
    this.saldo = Number(row.saldo);
    this.estado = row.estado;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      creditoId: this.creditoId,
      numero: this.numero,
      fechaVencimiento: this.fechaVencimiento,
      valor: this.valor,
      saldo: this.saldo,
      estado: this.estado,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Cuota };
