const Api = (function () {
  const BASE_URL = '/api';

  function getToken() {
    return localStorage.getItem('token');
  }

  function getUsuario() {
    const raw = localStorage.getItem('usuario');
    return raw ? JSON.parse(raw) : null;
  }

  function setSesion(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  }

  function limpiarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  async function request(metodo, ruta, body, options = {}) {
    const headers = { ...(options.headers || {}) };
    let fetchBody = body;

    if (body !== undefined && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      fetchBody = JSON.stringify(body);
    }

    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const respuesta = await fetch(`${BASE_URL}${ruta}`, {
      method: metodo,
      headers,
      body: fetchBody
    });

    if (respuesta.status === 401) {
      limpiarSesion();
      if (!location.pathname.endsWith('index.html') && location.pathname !== '/') {
        location.href = 'index.html';
      }
      throw new Error('Sesión expirada, vuelve a iniciar sesión');
    }

    const contentType = respuesta.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al procesar la solicitud`);
      }
      return respuesta;
    }

    const data = await respuesta.json();

    if (!respuesta.ok || data.status === 'error') {
      const mensaje = data.message || 'Ocurrió un error inesperado';
      const detalles = Array.isArray(data.detalles) ? data.detalles.join(' | ') : null;
      const error = new Error(detalles ? `${mensaje}: ${detalles}` : mensaje);
      error.codigo = data.codigo;
      throw error;
    }

    return data;
  }

  return {
    get: (ruta) => request('GET', ruta),
    post: (ruta, body) => request('POST', ruta, body),
    put: (ruta, body) => request('PUT', ruta, body),
    patch: (ruta, body) => request('PATCH', ruta, body),
    delete: (ruta) => request('DELETE', ruta),
    getToken,
    getUsuario,
    setSesion,
    limpiarSesion
  };
})();
