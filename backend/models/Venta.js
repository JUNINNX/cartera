class Venta {
  constructor(row) {
    this.id = Number(row.id);
    this.numeroFactura = row.numero_factura;
    this.fecha = row.fecha;
    this.clienteId = Number(row.cliente_id);
    this.clienteNombre = row.cliente_nombre || null;
    this.usuarioId = Number(row.usuario_id);
    this.valorTotal = Number(row.valor_total);
    this.cuotaInicial = Number(row.cuota_inicial);
    this.saldoFinanciado = Number(row.saldo_financiado);
    this.numeroCuotas = row.numero_cuotas;
    this.interes = Number(row.interes);
    this.valorCuota = Number(row.valor_cuota);
    this.primerVencimiento = row.primer_vencimiento;
    this.observaciones = row.observaciones;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      numeroFactura: this.numeroFactura,
      fecha: this.fecha,
      clienteId: this.clienteId,
      clienteNombre: this.clienteNombre,
      usuarioId: this.usuarioId,
      valorTotal: this.valorTotal,
      cuotaInicial: this.cuotaInicial,
      saldoFinanciado: this.saldoFinanciado,
      numeroCuotas: this.numeroCuotas,
      interes: this.interes,
      valorCuota: this.valorCuota,
      primerVencimiento: this.primerVencimiento,
      observaciones: this.observaciones,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Venta };
