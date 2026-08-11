const { Router } = require('express');
const reportesController = require('../controllers/reportes.controller');
const { validateFiltrosPagos } = require('../validators/reportes.validator');
const { auth } = require('../middleware/auth');

const router = Router();

router.use(auth);

router.get('/pagos', validateFiltrosPagos, reportesController.pagosJson);
router.get('/pagos/excel', validateFiltrosPagos, reportesController.pagosExcel);
router.get('/pagos/pdf', validateFiltrosPagos, reportesController.pagosPdf);

module.exports = router;
