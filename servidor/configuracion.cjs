const path = require('node:path');

module.exports = {
  puerto: Number(process.env.PORT) || 3000,
  host: process.env.HOST || '127.0.0.1',
  carpetaPublica: path.resolve(__dirname, '..', 'dist'),
  tiposContenido: {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
  },
};
