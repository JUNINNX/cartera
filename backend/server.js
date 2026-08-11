const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');

const { validateEnv } = require('./config/env');
validateEnv();

const { pool, testConnection } = require('./config/db');
const { asyncHandler } = require('./utils/asyncHandler');
const { respuestaExito } = require('./utils/respuestaApi');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { compresion } = require('./middleware/compresion');
const { crearRateLimiter } = require('./middleware/rateLimiter');
const authRoutes = require('./routes/auth.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const clientesRoutes = require('./routes/clientes.routes');
const ventasRoutes = require('./routes/ventas.routes');
const creditosRoutes = require('./routes/creditos.routes');
const cuotasRoutes = require('./routes/cuotas.routes');
const pagosRoutes = require('./routes/pagos.routes');
const reportesRoutes = require('./routes/reportes.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const { iniciarJobMarcarVencidas } = require('./jobs/marcarVencidas.job');

const app = express();

app.use(helmet());
app.use(cors());
app.use(compresion);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'frontend'), { maxAge: '1h', etag: true }));

const limitarLogin = crearRateLimiter({ ventanaMs: 15 * 60 * 1000, maxIntentos: 10 });

app.get(
  '/api/health',
  asyncHandler(async (req, res) => {
    const serverTime = await testConnection();
    return respuestaExito(res, 200, { database: 'connected', serverTime });
  })
);

app.use('/api/auth/login', limitarLogin);
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/creditos', creditosRoutes);
app.use('/api/cuotas', cuotasRoutes);
app.use('/api/pagos', pagosRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
  iniciarJobMarcarVencidas();
});

function apagarOrdenadamente(señal) {
  console.log(`\n${señal} recibida. Cerrando servidor ordenadamente...`);
  server.close(async () => {
    try {
      await pool.end();
      console.log('Conexiones a PostgreSQL cerradas. Adiós.');
      process.exit(0);
    } catch (error) {
      console.error('Error cerrando el pool de PostgreSQL:', error.message);
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.error('No se pudo cerrar ordenadamente a tiempo, forzando salida.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => apagarOrdenadamente('SIGTERM'));
process.on('SIGINT', () => apagarOrdenadamente('SIGINT'));

module.exports = app;
