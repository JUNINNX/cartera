const dashboardService = require('../services/dashboardService');
const { asyncHandler } = require('../utils/asyncHandler');
const { respuestaExito } = require('../utils/respuestaApi');

const resumen = asyncHandler(async (req, res) => {
  const data = await dashboardService.obtenerResumen();
  return respuestaExito(res, 200, data);
});

module.exports = { resumen };
