'use strict';

let catalogoRemoto = false;
let metodosPago = [];

const MOLIENDAS = {
  MOLIDO_MEDIA: 'Media · filtrado',
  MOLIDO_FINA: 'Fina · espresso',
  MOLIDO_GRUESA: 'Gruesa · prensa francesa',
  EN_GRANO: 'Sin molienda',
};

function idProducto(codigo) {
  return /^P\d{7}$/.test(codigo) ? Number(codigo.slice(1)) : codigo;
}

function imagenSegura(url) {
  try { return new URL(url).protocol === 'https:' ? url : 'favicon.svg'; }
  catch { return 'favicon.svg'; }
}

function numeroOpcional(valor) {
  return valor === null ? null : Number(valor);
}

function presentacionDeMolienda(molienda) {
  if (molienda === 'EN_GRANO') return 'En grano';
  if (molienda === 'NO_APLICA') return 'Unidad';
  return 'Molido';
}

function pesoDeUnidad(unidad, cantidad) {
  return unidad === 'G' ? `${Number(cantidad)} g` : 'Unidad';
}

function varianteVista(v) {
  return {
    code: v.pre_codigo__,
    productCode: v.prd_codigo__,
    price: numeroOpcional(v.pre_precio__),
    stock: numeroOpcional(v.pre_stock__),
    weight: pesoDeUnidad(v.unm_codigo__, v.pre_cantidad__),
    presentation: presentacionDeMolienda(v.pre_molienda__),
    grind: MOLIENDAS[v.pre_molienda__] || '',
  };
}

function extraerDeDescripcion(descripcion, patron, predeterminado) {
  return descripcion.match(patron)?.[1] || predeterminado;
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function nombreCategoria(categorias, codigo) {
  return categorias.find((c) => c.cat_codigo__ === codigo)?.cat_nombre__ || '';
}

function productoVista(registro, categorias, variantes) {
  const opciones = variantes.filter((v) => v.prd_codigo__ === registro.prd_codigo__).map(varianteVista);
  const descripcion = registro.prd_descripcion__ || '';
  return {
    id: idProducto(registro.prd_codigo__),
    code: registro.prd_codigo__,
    name: registro.prd_nombre__,
    description: descripcion,
    category: nombreCategoria(categorias, registro.cat_codigo__),
    image: imagenSegura(registro.prd_imagen_url__),
    origin: extraerDeDescripcion(descripcion, /Origen de referencia: ([^,]+),/, 'Loja'),
    roast: capitalizar(extraerDeDescripcion(descripcion, /Tostado ([^,]+),/, '')),
    variants: opciones,
    price: opciones.find((v) => v.price !== null)?.price || 0,
    presentation: opciones[0]?.presentation || 'Unidad',
    weight: opciones[0]?.weight || 'Unidad',
    stock: opciones.some((v) => v.stock > 0 && v.price !== null),
  };
}

function consultarTablasCatalogo() {
  return Promise.all([
    resultadoConsulta(baseDatos.from('producto').select('prd_codigo__,cat_codigo__,prd_nombre__,prd_descripcion__,prd_imagen_url__,prd_iva_porcentaje__').order('prd_codigo__')),
    resultadoConsulta(baseDatos.from('categoria').select('cat_codigo__,cat_nombre__')),
    resultadoConsulta(baseDatos.from('presentacion').select('pre_codigo__,prd_codigo__,unm_codigo__,pre_cantidad__,pre_molienda__,pre_precio__,pre_stock__').order('pre_codigo__')),
    resultadoConsulta(baseDatos.from('metodo_pago').select('met_codigo__,met_nombre__')),
  ]);
}

async function cargarCatalogoRemoto() {
  const [registros, categorias, variantes, metodos] = await consultarTablasCatalogo();
  const lista = registros.map((registro) => productoVista(registro, categorias, variantes));
  products.splice(0, products.length, ...lista);
  metodosPago = metodos;
  catalogoRemoto = true;
}

function metodosDisponibles() {
  return metodosPago.filter((m) => m.met_codigo__ === TIENDA.metodoTarjeta);
}

function buscarVariante(producto, presentacion, peso, molienda = '') {
  return producto?.variants?.find((v) => v.presentation === presentacion && v.weight === peso &&
    (presentacion !== 'Molido' || v.grind === (molienda || 'Media · filtrado')));
}

function buscarProductoDeVariante(codigo) {
  return products.find((p) => p.variants?.some((v) => v.code === codigo));
}

function lineaDesdeVariante(codigo, cantidad) {
  const producto = buscarProductoDeVariante(codigo);
  const v = producto?.variants.find((variante) => variante.code === codigo);
  if (!v) return null;
  return { id: producto.id, variant: codigo, qty: cantidad, presentation: v.presentation, weight: v.weight, grind: v.grind, unitPrice: v.price };
}
