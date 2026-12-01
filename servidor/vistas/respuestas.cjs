function enviarArchivo(res, contenido, tipo) {
  res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  res.end(contenido);
}

function enviarNoEncontrado(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('No encontrado');
}

function enviarError(res) {
  res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Error al leer el archivo');
}

module.exports = { enviarArchivo, enviarNoEncontrado, enviarError };
