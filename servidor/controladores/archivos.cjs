const { rutaSolicitada, tipoDeArchivo, resolverArchivo, leerArchivo } = require('../modelos/archivos.cjs');
const { enviarArchivo, enviarNoEncontrado, enviarError } = require('../vistas/respuestas.cjs');

async function servirArchivo(req, res) {
  const nombre = rutaSolicitada(req.url);
  const absoluta = resolverArchivo(nombre);
  if (!absoluta) return enviarNoEncontrado(res);
  try {
    const contenido = await leerArchivo(absoluta);
    if (!contenido) return enviarNoEncontrado(res);
    return enviarArchivo(res, contenido, tipoDeArchivo(nombre));
  } catch (error) {
    console.error(error);
    return enviarError(res);
  }
}

module.exports = { servirArchivo };
