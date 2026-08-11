require('dotenv').config();

const BASE_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}/api`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@cartera.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'claveSegura123';

let total = 0;
let fallidas = 0;
let token = null;

function sufijo() {
  return Date.now().toString().slice(-8);
}

async function llamar(metodo, ruta, body, opciones = {}) {
  const headers = { ...(opciones.headers || {}) };
  let fetchBody = body;

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  if (token && !opciones.sinToken) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${BASE_URL}${ruta}`, { method: metodo, headers, body: fetchBody });
  const contentType = respuesta.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await respuesta.json() : null;

  return { status: respuesta.status, data, respuesta };
}

async function verificar(descripcion, fn) {
  total++;
  try {
    await fn();
    console.log(`  OK   ${descripcion}`);
  } catch (error) {
    fallidas++;
    console.log(`  FAIL ${descripcion}`);
    console.log(`       -> ${error.message}`);
  }
}

function assert(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
}

async function main() {
  const idUnico = sufijo();
  let clienteId;
  let ventaId;
  let creditoId;
  let cuotas;
  let pagoId;

  console.log(`\nPruebas finales — API_URL=${BASE_URL}\n`);

  console.log('1. Salud del servidor y base de datos');
  await verificar('GET /health responde 200 con base de datos conectada', async () => {
    const r = await llamar('GET', '/health', undefined, { sinToken: true });
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(r.data.data.database === 'connected', 'la base de datos no está conectada');
  });

  console.log('\n2. Autenticación');
  await verificar('Login con credenciales inválidas devuelve 401', async () => {
    const r = await llamar('POST', '/auth/login', { email: ADMIN_EMAIL, password: 'incorrecta123' }, { sinToken: true });
    assert(r.status === 401, `status esperado 401, recibido ${r.status}`);
  });

  await verificar('Login con credenciales válidas devuelve token', async () => {
    const r = await llamar('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }, { sinToken: true });
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(typeof r.data.data.token === 'string', 'no se recibió token');
    token = r.data.data.token;
  });

  await verificar('Ruta protegida sin token devuelve 401', async () => {
    const r = await llamar('GET', '/clientes', undefined, { sinToken: true });
    assert(r.status === 401, `status esperado 401, recibido ${r.status}`);
  });

  console.log('\n3. Clientes (CRUD)');
  await verificar('Crear cliente', async () => {
    const r = await llamar('POST', '/clientes', {
      documento: `TEST-${idUnico}`,
      nombre: 'Cliente de Prueba',
      correo: `cliente${idUnico}@test.com`
    });
    assert(r.status === 201, `status esperado 201, recibido ${r.status}: ${JSON.stringify(r.data)}`);
    clienteId = r.data.data.id;
  });

  await verificar('Listar clientes incluye el recién creado', async () => {
    const r = await llamar('GET', `/clientes?search=TEST-${idUnico}`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(r.data.data.some((c) => c.id === clienteId), 'el cliente creado no aparece en el listado');
  });

  await verificar('Editar cliente', async () => {
    const r = await llamar('PUT', `/clientes/${clienteId}`, {
      documento: `TEST-${idUnico}`,
      nombre: 'Cliente de Prueba Editado'
    });
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(r.data.data.nombre === 'Cliente de Prueba Editado', 'el nombre no se actualizó');
  });

  console.log('\n4. Ventas');
  await verificar('Crear venta calcula saldoFinanciado y valorCuota correctamente', async () => {
    const r = await llamar('POST', '/ventas', {
      numeroFactura: `FAC-TEST-${idUnico}`,
      clienteId,
      valorTotal: 500000,
      cuotaInicial: 100000,
      numeroCuotas: 4,
      interes: 0,
      primerVencimiento: '2026-09-01'
    });
    assert(r.status === 201, `status esperado 201, recibido ${r.status}: ${JSON.stringify(r.data)}`);
    assert(r.data.data.saldoFinanciado === 400000, `saldoFinanciado esperado 400000, recibido ${r.data.data.saldoFinanciado}`);
    assert(r.data.data.valorCuota === 100000, `valorCuota esperado 100000, recibido ${r.data.data.valorCuota}`);
    ventaId = r.data.data.id;
  });

  console.log('\n5. Créditos: flujo completo de estados');
  await verificar('Solicitar crédito queda en PENDIENTE', async () => {
    const r = await llamar('POST', '/creditos', { ventaId });
    assert(r.status === 201, `status esperado 201, recibido ${r.status}: ${JSON.stringify(r.data)}`);
    assert(r.data.data.estado === 'PENDIENTE', `estado esperado PENDIENTE, recibido ${r.data.data.estado}`);
    creditoId = r.data.data.id;
  });

  await verificar('No se puede desembolsar un crédito PENDIENTE (409)', async () => {
    const r = await llamar('PATCH', `/creditos/${creditoId}/desembolsar`);
    assert(r.status === 409, `status esperado 409, recibido ${r.status}`);
  });

  await verificar('Aprobar crédito', async () => {
    const r = await llamar('PATCH', `/creditos/${creditoId}/aprobar`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(r.data.data.estado === 'APROBADA', `estado esperado APROBADA, recibido ${r.data.data.estado}`);
  });

  await verificar('Desembolsar crédito genera las 4 cuotas y pasa a ACTIVA', async () => {
    const r = await llamar('PATCH', `/creditos/${creditoId}/desembolsar`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}: ${JSON.stringify(r.data)}`);
    assert(r.data.data.estado === 'ACTIVA', `estado esperado ACTIVA, recibido ${r.data.data.estado}`);
    assert(r.data.data.saldoPendiente === 400000, `saldoPendiente esperado 400000, recibido ${r.data.data.saldoPendiente}`);

    const rc = await llamar('GET', `/creditos/${creditoId}/cuotas`);
    assert(rc.data.data.length === 4, `se esperaban 4 cuotas, se generaron ${rc.data.data.length}`);
    cuotas = rc.data.data;
  });

  console.log('\n6. Pagos: registro, límite de saldo y anulación');
  await verificar('Pago mayor al saldo de la cuota se rechaza (422)', async () => {
    const r = await llamar('POST', '/pagos', { cuotaId: cuotas[0].id, valor: 999999, metodo: 'EFECTIVO' });
    assert(r.status === 422, `status esperado 422, recibido ${r.status}`);
  });

  await verificar('Registrar pago completo de la primera cuota', async () => {
    const r = await llamar('POST', '/pagos', { cuotaId: cuotas[0].id, valor: cuotas[0].valor, metodo: 'EFECTIVO' });
    assert(r.status === 201, `status esperado 201, recibido ${r.status}: ${JSON.stringify(r.data)}`);
    pagoId = r.data.data.id;
  });

  await verificar('La cuota pagada queda en estado PAGADA con saldo 0', async () => {
    const r = await llamar('GET', `/cuotas/${cuotas[0].id}`);
    assert(r.data.data.estado === 'PAGADA', `estado esperado PAGADA, recibido ${r.data.data.estado}`);
    assert(r.data.data.saldo === 0, `saldo esperado 0, recibido ${r.data.data.saldo}`);
  });

  await verificar('El saldoPendiente del crédito disminuyó', async () => {
    const r = await llamar('GET', `/creditos/${creditoId}`);
    assert(r.data.data.saldoPendiente === 300000, `saldoPendiente esperado 300000, recibido ${r.data.data.saldoPendiente}`);
  });

  await verificar('Anular el pago revierte cuota y saldo del crédito', async () => {
    const r = await llamar('PATCH', `/pagos/${pagoId}/anular`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(r.data.data.estado === 'ANULADO', `estado esperado ANULADO, recibido ${r.data.data.estado}`);

    const rc = await llamar('GET', `/cuotas/${cuotas[0].id}`);
    assert(rc.data.data.estado === 'PENDIENTE', `estado de cuota esperado PENDIENTE, recibido ${rc.data.data.estado}`);
    assert(rc.data.data.saldo === cuotas[0].valor, 'el saldo de la cuota no se revirtió correctamente');

    const rcr = await llamar('GET', `/creditos/${creditoId}`);
    assert(rcr.data.data.saldoPendiente === 400000, `saldoPendiente esperado 400000, recibido ${rcr.data.data.saldoPendiente}`);
  });

  await verificar('No se puede anular un pago ya anulado (409)', async () => {
    const r = await llamar('PATCH', `/pagos/${pagoId}/anular`);
    assert(r.status === 409, `status esperado 409, recibido ${r.status}`);
  });

  console.log('\n7. Cuotas y jobs');
  await verificar('Job de marcar vencidas responde correctamente', async () => {
    const r = await llamar('POST', '/cuotas/marcar-vencidas');
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    assert(typeof r.data.data.cuotasMarcadasVencidas === 'number', 'no se recibió el conteo esperado');
  });

  console.log('\n8. Reportes');
  await verificar('Reporte de pagos en JSON responde 200', async () => {
    const r = await llamar('GET', `/reportes/pagos?clienteId=${clienteId}`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
  });

  await verificar('Reporte de pagos en Excel responde con el content-type correcto', async () => {
    const r = await llamar('GET', `/reportes/pagos/excel?clienteId=${clienteId}`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    const contentType = r.respuesta.headers.get('content-type') || '';
    assert(contentType.includes('spreadsheetml'), `content-type inesperado: ${contentType}`);
  });

  await verificar('Reporte de pagos en PDF responde con el content-type correcto', async () => {
    const r = await llamar('GET', `/reportes/pagos/pdf?clienteId=${clienteId}`);
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    const contentType = r.respuesta.headers.get('content-type') || '';
    assert(contentType.includes('application/pdf'), `content-type inesperado: ${contentType}`);
  });

  console.log('\n9. Dashboard');
  await verificar('Dashboard responde con todas las métricas esperadas', async () => {
    const r = await llamar('GET', '/dashboard');
    assert(r.status === 200, `status esperado 200, recibido ${r.status}`);
    const campos = [
      'clientes', 'creditosActivos', 'creditosVencidos', 'carteraTotal', 'carteraVencida',
      'creditosPagados', 'recaudo', 'moraPromedioDias', 'clientesEnMora',
      'creditosPorVencerSemana', 'proximosVencimientos'
    ];
    campos.forEach((campo) => assert(campo in r.data.data, `falta el campo ${campo} en el dashboard`));
  });

  console.log('\n10. Autorización por rol');
  await verificar('Un usuario sin token no puede acceder a /usuarios (401)', async () => {
    const r = await llamar('GET', '/usuarios', undefined, { sinToken: true });
    assert(r.status === 401, `status esperado 401, recibido ${r.status}`);
  });

  console.log(`\nResultado: ${total - fallidas}/${total} pruebas pasaron.\n`);

  if (fallidas > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\nError fatal ejecutando la suite de pruebas:', error.message);
  process.exitCode = 1;
});
