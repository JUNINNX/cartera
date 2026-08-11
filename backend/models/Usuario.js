class Usuario {
  constructor(row) {
    this.id = Number(row.id);
    this.nombreCompleto = row.nombre_completo;
    this.documento = row.documento;
    this.email = row.email;
    this.passwordHash = row.password_hash;
    this.rolId = Number(row.rol_id);
    this.rolNombre = row.rol_nombre || null;
    this.activo = row.activo;
    this.createdAt = row.created_at;
    this.updatedAt = row.updated_at;
  }

  toPublico() {
    return {
      id: this.id,
      nombreCompleto: this.nombreCompleto,
      documento: this.documento,
      email: this.email,
      rol: this.rolNombre,
      activo: this.activo,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = { Usuario };
