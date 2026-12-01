const http = require('node:http');
const { puerto, host } = require('./configuracion.cjs');
const { enrutar } = require('./rutas.cjs');

function iniciarServidor() {
  return http.createServer(enrutar).listen(puerto, host, () => console.log(`Café Mercadillo: http://localhost:${puerto}`));
}

if (require.main === module) iniciarServidor();

module.exports = { iniciarServidor };
