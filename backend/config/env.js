require('dotenv').config();

const SIEMPRE_REQUERIDAS = ['PORT', 'JWT_SECRET', 'JWT_EXPIRES_IN'];
const REQUERIDAS_SIN_DATABASE_URL = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

function validateEnv() {
  const requeridas = process.env.DATABASE_URL
    ? SIEMPRE_REQUERIDAS
    : [...SIEMPRE_REQUERIDAS, ...REQUERIDAS_SIN_DATABASE_URL];

  const faltantes = requeridas.filter((key) => !process.env[key]);
  if (faltantes.length > 0) {
    throw new Error(`Faltan variables de entorno obligatorias: ${faltantes.join(', ')}`);
  }
}

module.exports = { validateEnv };
