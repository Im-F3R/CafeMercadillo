const { servirArchivo } = require('./controladores/archivos.cjs');
const { enviarNoEncontrado } = require('./vistas/respuestas.cjs');

function enrutar(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return enviarNoEncontrado(res);
  return servirArchivo(req, res);
}

module.exports = { enrutar };
