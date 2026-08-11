const bcrypt = require('bcrypt');
const usuariosRepository = require('../repositories/usuarios.repository');
const { parsePaginacion, buildMeta } = require('../utils/paginacion');
const { ApiError, CODIGOS_ERROR } = require('../constants/errores');

const SALT_ROUNDS = 10;

async function listar(query) {
  const { page, limit, offset } = parsePaginacion(query);
  const filtros = { limit, offset };

  if (query.search) filtros.search = query.search;
  if (query.activo !== undefined) filtros.activo = query.activo === 'true';
  if (query.rolId !== undefined) filtros.rolId = Number(query.rolId);

  const { total, usuarios } = await usuariosRepository.findAll(filtros);

  return {
    usuarios: usuarios.map((u) => u.toPublico()),
    meta: buildMeta({ page, limit, total })
  };
}

async function obtenerPorId(id) {
  const usuario = await usuariosRepository.findById(id);
  if (!usuario) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Usuario no encontrado');
  }
  return usuario.toPublico();
}

async function crear({ nombreCompleto, documento, email, password, rol }) {
  const rolId = await usuariosRepository.findRolIdPorNombre(rol);
  if (!rolId) {
    throw new ApiError(422, CODIGOS_ERROR.VALIDACION, `El rol ${rol} no existe`);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const usuario = await usuariosRepository.create({
    nombreCompleto,
    documento,
    email,
    passwordHash,
    rolId
  });

  return usuario.toPublico();
}

async function actualizar(id, { nombreCompleto, documento, email, rol }) {
  await obtenerPorId(id);

  const rolId = await usuariosRepository.findRolIdPorNombre(rol);
  if (!rolId) {
    throw new ApiError(422, CODIGOS_ERROR.VALIDACION, `El rol ${rol} no existe`);
  }

  const usuario = await usuariosRepository.update(id, { nombreCompleto, documento, email, rolId });
  return usuario.toPublico();
}

async function cambiarPassword(id, password) {
  await obtenerPorId(id);
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const usuario = await usuariosRepository.updatePassword(id, passwordHash);
  return usuario.toPublico();
}

async function activar(id) {
  await obtenerPorId(id);
  const usuario = await usuariosRepository.setActivo(id, true);
  return usuario.toPublico();
}

async function desactivar(id) {
  await obtenerPorId(id);
  const usuario = await usuariosRepository.setActivo(id, false);
  return usuario.toPublico();
}

async function eliminar(id) {
  await obtenerPorId(id);
  const eliminado = await usuariosRepository.deleteById(id);
  if (!eliminado) {
    throw new ApiError(404, CODIGOS_ERROR.NO_ENCONTRADO, 'Usuario no encontrado');
  }
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  cambiarPassword,
  activar,
  desactivar,
  eliminar
};
