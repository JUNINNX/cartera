require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const usuariosRepository = require('../repositories/usuarios.repository');
const { ROLES } = require('../constants/roles');

async function main() {
  const [nombreCompleto, documento, email, password] = process.argv.slice(2);

  if (!nombreCompleto || !documento || !email || !password) {
    console.error(
      'Uso: node scripts/createAdmin.js "<nombre completo>" <documento> <email> <password>'
    );
    process.exitCode = 1;
    return;
  }

  if (password.length < 6) {
    console.error('La contraseña debe tener al menos 6 caracteres');
    process.exitCode = 1;
    return;
  }

  const existente = await usuariosRepository.findByEmail(email);
  if (existente) {
    console.error(`Ya existe un usuario con el email ${email}`);
    process.exitCode = 1;
    return;
  }

  const rolId = await usuariosRepository.findRolIdPorNombre(ROLES.ADMINISTRADOR);
  if (!rolId) {
    console.error('No existe el rol ADMINISTRADOR. Ejecuta primero database/seed.sql');
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const usuario = await usuariosRepository.create({
    nombreCompleto,
    documento,
    email,
    passwordHash,
    rolId
  });

  console.log('Usuario administrador creado:');
  console.log(usuario.toPublico());
}

main()
  .catch((error) => {
    console.error('Error creando el usuario administrador:', error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    pool.end();
  });
