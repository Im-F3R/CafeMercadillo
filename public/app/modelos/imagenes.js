'use strict';

const imagenesLocales = {
  1: { carpeta: 'cafe-premium-loja', prefijo: 'CafeMercadilloLojano', extension: 'webp' },
  2: { carpeta: 'cafe-altura-alamor', prefijo: 'CafeMercadilloAlturaAlamor', extension: 'webp' },
  3: { carpeta: 'cafe-origen-mercadillo', prefijo: 'CafeMercadillo', extension: 'webp' },
  5: { carpeta: 'cafe-especial-mercadillo', prefijo: 'CafeMercadilloEspecial', extension: 'webp' },
  6: { carpeta: 'cafe-intenso-alamor', prefijo: 'CafeMercadilloIntensoAlamor', extension: 'webp' },
  7: { carpeta: 'cafe-suave-mercadillo', prefijo: 'CafeMercadilloSuaveMercadillo', extension: 'webp' },
  8: { carpeta: 'cafe-organico-loja', prefijo: 'CafeMercadilloOrganico', extension: 'webp' },
  9: { carpeta: 'cafe-reserva-altura', prefijo: 'CafeMercadilloReservaAltura', extension: 'webp' },
  10: { carpeta: 'pack-origen', prefijo: 'CafeMercadilloPackOrigen', extension: 'webp' },
  11: { carpeta: 'cafe-descafeinado', prefijo: 'CafeMercadilloDescaeinado', extension: 'webp' },
  12: { carpeta: 'cafe-tostado-artesanal', prefijo: 'CafeMercadilloTostadoArtesanal', extension: 'webp' },
  13: { archivo: 'imagenes/productos-lojanos/BocadillosLojanos.webp' },
  14: { archivo: 'imagenes/productos-lojanos/DulceDeGuayaba.webp' },
  15: { archivo: 'imagenes/productos-lojanos/roscones.webp' },
  16: { archivo: 'imagenes/productos-lojanos/ConservaDulceDeLeche.webp' },
  17: { archivo: 'imagenes/productos-lojanos/Horchata.webp' },
  18: { archivo: 'imagenes/productos-lojanos/MielDeAbeja.webp' },
  19: { archivo: 'imagenes/productos-lojanos/PanelaArtesanal.webp' },
  20: { archivo: 'imagenes/productos-lojanos/InfusionDeHierbas.webp' },
  21: { archivo: 'imagenes/productos-lojanos/CajaSaboresDeLoja.webp' },
  22: { archivo: 'imagenes/productos-lojanos/AmantesDelCafe.webp' },
  23: { archivo: 'imagenes/productos-lojanos/PackTradicionLojana.webp' },
  24: { archivo: 'imagenes/productos-lojanos/KitDeCafeYTaza.webp' },
  25: { archivo: 'imagenes/productos-lojanos/Bizcochuelo.webp' },
  26: { archivo: 'imagenes/productos-lojanos/Quesadilla.webp' },
  27: { archivo: 'imagenes/productos-lojanos/FaldiqueraDeMani.webp' },
  28: { archivo: 'imagenes/productos-lojanos/Suspiros.webp' },
  29: { archivo: 'imagenes/productos-lojanos/Cocada.webp' },
  30: { archivo: 'imagenes/productos-lojanos/GalletasDePanela.webp' },
  31: { archivo: 'imagenes/productos-lojanos/ManiTostado.webp' },
  32: { archivo: 'imagenes/productos-lojanos/maizTostado.webp' },
  33: { archivo: 'imagenes/productos-lojanos/HarinaDeMaiz.webp' },
  34: { archivo: 'imagenes/productos-lojanos/PastaDeMani.webp' },
  35: { archivo: 'imagenes/productos-lojanos/FrejolSeco.webp' },
  36: { archivo: 'imagenes/productos-lojanos/ChocolateDeMesa.webp' },
  37: { archivo: 'imagenes/productos-lojanos/CajaCafeYBocadillos.webp' },
  38: { archivo: 'imagenes/productos-lojanos/DulcesParaCompartir.webp' },
  39: { archivo: 'imagenes/productos-lojanos/KitHorchataMiel.webp' },
  40: { archivo: 'imagenes/productos-lojanos/DuoDeCafes.webp' },
  41: { archivo: 'imagenes/productos-lojanos/CajaDeMerienda.webp' },
  42: { archivo: 'imagenes/productos-lojanos/CocinaTradicional.webp' },
};

const GRAMOS_POR_PESO = { '250 g': '250', '450 g': '450', '900 g': '900' };

function rutaImagenVariante(archivos, presentacion, gramos) {
  const formato = presentacion === 'En grano' ? 'EnGrano' : '';
  return `imagenes/${archivos.carpeta}/${archivos.prefijo}${formato}${gramos}.${archivos.extension}`;
}

function imagenProducto(producto, presentacion = 'Molido', peso = '250 g') {
  const archivos = imagenesLocales[producto?.id];
  if (!archivos) return producto?.image || 'favicon.svg';
  if (archivos.archivo) return archivos.archivo;
  const gramos = GRAMOS_POR_PESO[peso];
  if (!gramos || !['Molido', 'En grano'].includes(presentacion)) return producto.image;
  return rutaImagenVariante(archivos, presentacion, gramos);
}
