// Reglas de validación de productos y presentaciones (mismos límites que las columnas de la base).

const MOLIENDAS = ['MOLIDO_MEDIA', 'MOLIDO_FINA', 'MOLIDO_GRUESA', 'EN_GRANO', 'NO_APLICA'];
const CODIGO_PRODUCTO = /^P[0-9]{7}$/;
const CODIGO_PRESENTACION = /^V[0-9]{7}$/;
const MAX_PRESENTACIONES = 12;
const IVA_POR_DEFECTO = 15;

const textoValido = (valor, minimo, maximo) =>
    typeof valor === 'string' && valor.trim().length >= minimo && valor.trim().length <= maximo;

const numeroEnRango = (valor, minimo, maximo) =>
    typeof valor === 'number' && Number.isFinite(valor) && valor >= minimo && valor <= maximo;

const enteroEnRango = (valor, minimo, maximo) => Number.isInteger(valor) && numeroEnRango(valor, minimo, maximo);

function urlImagenValida(valor) {
    if (valor === undefined || valor === '') return true;
    if (!textoValido(valor, 1, 500)) return false;
    try { return new URL(valor.trim()).protocol === 'https:'; } catch { return false; }
}

function erroresProducto(datos, categorias) {
    const errores = {};
    if (!textoValido(datos.nombre, 3, 100)) errores.nombre = 'El nombre debe tener entre 3 y 100 caracteres.';
    if (!categorias.includes(datos.categoria)) errores.categoria = 'Selecciona una categoría activa.';
    if (!textoValido(datos.descripcion, 10, 1000)) errores.descripcion = 'La descripción debe tener entre 10 y 1000 caracteres.';
    if (!urlImagenValida(datos.imagen)) errores.imagen = 'La imagen debe ser una dirección https de hasta 500 caracteres.';
    if (datos.iva !== undefined && !numeroEnRango(datos.iva, 0, 100)) errores.iva = 'El IVA debe estar entre 0 y 100.';
    return errores;
}

function errorPresentacion(p, unidades) {
    if (!p || typeof p !== 'object') return 'Presentación inválida.';
    if (!unidades.includes(p.unidad)) return 'Selecciona una unidad válida.';
    if (!numeroEnRango(p.cantidad, 0.001, 9999999)) return 'La cantidad debe ser mayor que cero.';
    if (!MOLIENDAS.includes(p.molienda)) return 'Selecciona una molienda válida.';
    if (p.unidad !== 'G' && p.molienda !== 'NO_APLICA') return 'La molienda solo aplica a productos por peso.';
    if (p.nombre !== undefined && !textoValido(p.nombre, 1, 60)) return 'El nombre de la presentación admite hasta 60 caracteres.';
    if (!numeroEnRango(p.precio, 0.01, 99999999.99)) return 'El precio debe ser mayor que cero.';
    if (!enteroEnRango(p.stock, 0, 9999999)) return 'El stock debe ser un número entero entre 0 y 9 999 999.';
    return '';
}

function erroresPresentaciones(presentaciones, unidades) {
    if (!Array.isArray(presentaciones) || !presentaciones.length || presentaciones.length > MAX_PRESENTACIONES) {
        return { presentaciones: `Añade entre 1 y ${MAX_PRESENTACIONES} presentaciones.` };
    }
    const errores = {};
    const combinaciones = new Set();
    presentaciones.forEach((p, indice) => {
        const error = errorPresentacion(p, unidades);
        const clave = `${p?.unidad}|${p?.cantidad}|${p?.molienda}`;
        if (error) errores[`presentaciones.${indice}`] = error;
        else if (combinaciones.has(clave)) errores[`presentaciones.${indice}`] = 'Esta presentación está repetida.';
        combinaciones.add(clave);
    });
    return errores;
}

function normalizarProducto(datos) {
    return {
        nombre: datos.nombre.trim(),
        categoria: datos.categoria,
        descripcion: datos.descripcion.trim(),
        imagen: (datos.imagen || '').trim(),
        // Los precios se registran sin IVA; por defecto se aplica el 15 % al pagar.
        iva: Number((datos.iva ?? IVA_POR_DEFECTO).toFixed(2)),
        presentaciones: datos.presentaciones.map((p) => ({
            unidad: p.unidad,
            cantidad: Number(p.cantidad.toFixed(3)),
            molienda: p.molienda,
            nombre: (p.nombre || (p.unidad === 'G' ? 'Bolsa' : 'Unidad')).trim(),
            precio: Number(p.precio.toFixed(2)),
            stock: p.stock
        }))
    };
}

function erroresActualizacion(datos) {
    const errores = {};
    if (datos.stock === undefined && datos.precio === undefined) errores.stock = 'Indica el nuevo stock o el nuevo precio.';
    if (datos.stock !== undefined && !enteroEnRango(datos.stock, 0, 9999999)) errores.stock = 'El stock debe ser un número entero entre 0 y 9 999 999.';
    if (datos.precio !== undefined && !numeroEnRango(datos.precio, 0.01, 99999999.99)) errores.precio = 'El precio debe ser mayor que cero.';
    return errores;
}

module.exports = {
    CODIGO_PRODUCTO, CODIGO_PRESENTACION, MOLIENDAS,
    erroresProducto, erroresPresentaciones, normalizarProducto, erroresActualizacion
};
