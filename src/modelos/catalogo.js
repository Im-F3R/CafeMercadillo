import { TIENDA } from '../configuracion.js';
import { estado, actualizarEstado } from './estado.js';
import { obtenerBaseDatos, resultadoConsulta } from './supabase.js';

export const buscarProducto = (id) => estado.products.find((p) => String(p.id) === String(id));

// Datos del catálogo incrustados en la página prerenderizada (permiten hidratar sin esperar a la red).
export function datosCatalogo() {
  return { products: estado.products, metodosPago: estado.metodosPago };
}

export function restaurarCatalogo({ products, metodosPago }) {
  actualizarEstado({ products, metodosPago, catalogoRemoto: true });
}


export const MOLIENDAS = {
  MOLIDO_MEDIA: 'Media · filtrado',
  MOLIDO_FINA: 'Fina · espresso',
  MOLIDO_GRUESA: 'Gruesa · prensa francesa',
  EN_GRANO: 'Sin molienda',
};

export function idProducto(codigo) {
  return /^P\d{7}$/.test(codigo) ? Number(codigo.slice(1)) : codigo;
}

export function imagenSegura(url) {
  try { return new URL(url).protocol === 'https:' ? url : 'favicon.svg'; }
  catch { return 'favicon.svg'; }
}

export function numeroOpcional(valor) {
  return valor === null ? null : Number(valor);
}

export function presentacionDeMolienda(molienda) {
  if (molienda === 'EN_GRANO') return 'En grano';
  if (molienda === 'NO_APLICA') return 'Unidad';
  return 'Molido';
}

export function pesoDeUnidad(unidad, cantidad) {
  return unidad === 'G' ? `${Number(cantidad)} g` : 'Unidad';
}

export function varianteVista(v) {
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

export function extraerDeDescripcion(descripcion, patron, predeterminado) {
  return descripcion.match(patron)?.[1] || predeterminado;
}

export function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function nombreCategoria(categorias, codigo) {
  return categorias.find((c) => c.cat_codigo__ === codigo)?.cat_nombre__ || '';
}

// Los productos y presentaciones desactivados desde administración no se muestran en la tienda.
const estaActivo = (columna) => (registro) => registro[columna] === 'A';

export function productoVista(registro, categorias, variantes) {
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
    // Los precios se guardan sin IVA; el porcentaje de cada producto se suma al pagar.
    iva: Number(registro.prd_iva_porcentaje__ ?? 0),
    presentation: opciones[0]?.presentation || 'Unidad',
    weight: opciones[0]?.weight || 'Unidad',
    stock: opciones.some((v) => v.stock > 0 && v.price !== null),
  };
}

export function consultarTablasCatalogo() {
  return Promise.all([
    resultadoConsulta(obtenerBaseDatos().from('producto').select('prd_codigo__,cat_codigo__,prd_nombre__,prd_descripcion__,prd_imagen_url__,prd_iva_porcentaje__,prd_estado__').order('prd_codigo__')),
    resultadoConsulta(obtenerBaseDatos().from('categoria').select('cat_codigo__,cat_nombre__')),
    resultadoConsulta(obtenerBaseDatos().from('presentacion').select('pre_codigo__,prd_codigo__,unm_codigo__,pre_cantidad__,pre_molienda__,pre_precio__,pre_stock__,pre_estado__').order('pre_codigo__')),
    resultadoConsulta(obtenerBaseDatos().from('metodo_pago').select('met_codigo__,met_nombre__')),
  ]);
}

export async function cargarCatalogoRemoto() {
  const [registros, categorias, variantes, metodos] = await consultarTablasCatalogo();
  const activas = variantes.filter(estaActivo('pre_estado__'));
  const lista = registros.filter(estaActivo('prd_estado__')).map((registro) => productoVista(registro, categorias, activas));
  actualizarEstado({ products: lista, metodosPago: metodos, catalogoRemoto: true });
}

export function metodosDisponibles() {
  return estado.metodosPago.filter((m) => m.met_codigo__ === TIENDA.metodoTarjeta);
}

export function buscarVariante(producto, presentacion, peso, molienda = '') {
  return producto?.variants?.find((v) => v.presentation === presentacion && v.weight === peso &&
    (presentacion !== 'Molido' || v.grind === (molienda || 'Media · filtrado')));
}

export function buscarProductoDeVariante(codigo) {
  return estado.products.find((p) => p.variants?.some((v) => v.code === codigo));
}

export function lineaDesdeVariante(codigo, cantidad) {
  const producto = buscarProductoDeVariante(codigo);
  const v = producto?.variants.find((variante) => variante.code === codigo);
  if (!v) return null;
  return { id: producto.id, variant: codigo, qty: cantidad, presentation: v.presentation, weight: v.weight, grind: v.grind, unitPrice: v.price };
}
