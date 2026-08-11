const { pool } = require('../config/db');
const { Usuario } = require('../models/Usuario');

const SELECT_BASE = `
  SELECT u.id, u.nombre_completo, u.documento, u.email, u.password_hash,
         u.rol_id, r.nombre AS rol_nombre, u.activo, u.created_at, u.updated_at
  FROM usuarios u
  INNER JOIN roles r ON r.id = u.rol_id
`;

async function findByEmail(email) {
  const result = await pool.query(`${SELECT_BASE} WHERE u.email = $1`, [email]);
  return result.rows.length ? new Usuario(result.rows[0]) : null;
}

async function findById(id) {
  const result = await pool.query(`${SELECT_BASE} WHERE u.id = $1`, [id]);
  return result.rows.length ? new Usuario(result.rows[0]) : null;
}

async function create({ nombreCompleto, documento, email, passwordHash, rolId }) {
  const result = await pool.query(
    `INSERT INTO usuarios (nombre_completo, documento, email, password_hash, rol_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nombre_completo, documento, email, password_hash, rol_id, activo, created_at, updated_at`,
    [nombreCompleto, documento, email, passwordHash, rolId]
  );
  return findById(result.rows[0].id);
}

async function findRolIdPorNombre(nombreRol) {
  const result = await pool.query('SELECT id FROM roles WHERE nombre = $1', [nombreRol]);
  return result.rows.length ? result.rows[0].id : null;
}

async function findAll({ search, activo, rolId, limit, offset }) {
  const condiciones = [];
  const valores = [];
  let i = 1;

  if (search) {
    condiciones.push(`(u.nombre_completo ILIKE $${i} OR u.documento ILIKE $${i} OR u.email ILIKE $${i})`);
    valores.push(`%${search}%`);
    i++;
  }

  if (activo !== undefined) {
    condiciones.push(`u.activo = $${i}`);
    valores.push(activo);
    i++;
  }

  if (rolId !== undefined) {
    condiciones.push(`u.rol_id = $${i}`);
    valores.push(rolId);
    i++;
  }

  const whereClause = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const totalResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM usuarios u ${whereClause}`,
    valores
  );

  const dataResult = await pool.query(
    `${SELECT_BASE} ${whereClause} ORDER BY u.nombre_completo ASC LIMIT $${i} OFFSET $${i + 1}`,
    [...valores, limit, offset]
  );

  return {
    total: totalResult.rows[0].total,
    usuarios: dataResult.rows.map((row) => new Usuario(row))
  };
}

async function update(id, { nombreCompleto, documento, email, rolId }) {
  await pool.query(
    `UPDATE usuarios
     SET nombre_completo = $1, documento = $2, email = $3, rol_id = $4
     WHERE id = $5`,
    [nombreCompleto, documento, email, rolId, id]
  );
  return findById(id);
}

async function updatePassword(id, passwordHash) {
  await pool.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
  return findById(id);
}

async function setActivo(id, activo) {
  await pool.query('UPDATE usuarios SET activo = $1 WHERE id = $2', [activo, id]);
  return findById(id);
}

async function deleteById(id) {
  const result = await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
  return result.rowCount > 0;
}

module.exports = {
  findByEmail,
  findById,
  create,
  findRolIdPorNombre,
  findAll,
  update,
  updatePassword,
  setActivo,
  deleteById
};
