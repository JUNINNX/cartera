const zlib = require('zlib');

const TIPOS_COMPRIMIBLES = ['application/json', 'text/html', 'text/css', 'application/javascript'];
const TAMANIO_MINIMO = 1024;

function compresion(req, res, next) {
  const aceptaGzip = (req.headers['accept-encoding'] || '').includes('gzip');
  if (!aceptaGzip) return next();

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  const chunks = [];
  let interceptando = true;

  res.write = function (chunk) {
    if (interceptando && chunk) chunks.push(Buffer.from(chunk));
    return true;
  };

  res.end = function (chunk) {
    if (chunk) chunks.push(Buffer.from(chunk));

    const contentType = (res.getHeader('Content-Type') || '').toString();
    const esComprimible = TIPOS_COMPRIMIBLES.some((tipo) => contentType.includes(tipo));
    const cuerpo = Buffer.concat(chunks);

    interceptando = false;

    if (!esComprimible || cuerpo.length < TAMANIO_MINIMO || res.getHeader('Content-Encoding')) {
      res.write = originalWrite;
      res.end = originalEnd;
      if (cuerpo.length) res.write(cuerpo);
      return res.end();
    }

    zlib.gzip(cuerpo, (err, comprimido) => {
      res.write = originalWrite;
      res.end = originalEnd;

      if (err) {
        res.write(cuerpo);
        return res.end();
      }

      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', comprimido.length);
      res.write(comprimido);
      res.end();
    });
  };

  next();
}

module.exports = { compresion };
