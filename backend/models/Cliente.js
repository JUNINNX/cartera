class Cliente {
  constructor(row) {
    this.id = Number(row.id);
    this.documento = row.documento;
    this.nombre = row.nombre;
    this.telefono = row.telefono;
    this.correo = row.correo;
    this.direccion = row.direccion;
    this.ciudad = row.ciudad;
    this.estado = row.estado;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      documento: this.documento,
      nombre: this.nombre,
      telefono: this.telefono,
      correo: this.correo,
      direccion: this.direccion,
      ciudad: this.ciudad,
      estado: this.estado,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Cliente };
