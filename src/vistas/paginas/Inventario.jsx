import { useMemo, useRef, useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { useCarga } from '../hooks/useCarga.js';
import { useAccion } from '../hooks/useAccion.js';
import { useFormulario, FormularioContexto } from '../hooks/useFormulario.js';
import { esAdministrador } from '../../modelos/soporte.js';
import { idProducto, imagenSegura } from '../../modelos/catalogo.js';
import { imagenProducto } from '../../modelos/imagenes.js';
import {
  cargarInventario, crearProducto, guardarPresentacion, eliminarProducto, reactivarProducto,
  presentacionVacia, describirPresentacion, stockTotal, ETIQUETAS_MOLIENDA, STOCK_BAJO,
  enlazarPrecios, valoresPresentacion, IVA_PRODUCTO_NUEVO,
} from '../../controladores/administracion.js';
import { Boton } from '../componentes/Enlace.jsx';
import { Migas } from '../componentes/Migas.jsx';
import { Campo, AreaTexto, MensajeError, useDescripcionCampo } from '../componentes/Campo.jsx';
import { MenuCuenta, PaginaVacia, Vacio } from '../componentes/Comunes.jsx';
import { formatearPrecio } from '../componentes/formato.js';

const FILTROS_ESTADO = [['A', 'Activos'], ['I', 'Desactivados'], ['', 'Todos']];

function SelectorCampo({ etiqueta, nombre, opciones, vacio, valor, alCambiar, className }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  const control = alCambiar ? { value: valor, onChange: (e) => { limpiar(); alCambiar(e.target.value); } } : { defaultValue: '', onChange: limpiar };
  return (
    <label className={className}>
      {etiqueta}
      <select id={id} name={nombre} required aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined} {...control}>
        {vacio && <option value="">{vacio}</option>}
        {opciones.map(([codigo, texto]) => <option key={codigo} value={codigo}>{texto}</option>)}
      </select>
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

function CampoNumero({ etiqueta, nombre, valor, alCambiar, ...atributos }) {
  const { id, error, descritoPor, limpiar } = useDescripcionCampo(nombre);
  return (
    <label>
      {etiqueta}
      <input id={id} name={nombre} type="number" required inputMode="decimal" value={valor}
        aria-describedby={descritoPor} aria-invalid={error ? 'true' : undefined}
        onChange={(e) => { limpiar(); alCambiar(e.target.value); }} {...atributos} />
      <MensajeError id={`${id}-error`} mensaje={error} />
    </label>
  );
}

function FilaNueva({ fila, indice, unidades, moliendas, cambiar, quitar, puedeQuitar, error }) {
  const nombre = (campo) => `p${fila.id}_${campo}`;
  const actualizar = (campo) => (valor) => cambiar(fila.id, enlazarPrecios({}, campo, valor, IVA_PRODUCTO_NUEVO));
  return (
    <fieldset className="admin-variant">
      <legend>Presentación {indice + 1}</legend>
      <div className="admin-variant-fields">
        <SelectorCampo etiqueta="Unidad" nombre={nombre('unidad')} valor={fila.unidad} alCambiar={actualizar('unidad')} opciones={unidades.map((u) => [u.codigo, u.nombre])} />
        <CampoNumero etiqueta={fila.unidad === 'G' ? 'Gramos' : 'Cantidad'} nombre={nombre('cantidad')} valor={fila.cantidad} alCambiar={actualizar('cantidad')} min="0.001" step="any" />
        {fila.unidad === 'G' && (
          <SelectorCampo etiqueta="Molienda" nombre={nombre('molienda')} valor={fila.molienda} alCambiar={actualizar('molienda')} opciones={moliendas.map((m) => [m, ETIQUETAS_MOLIENDA[m]])} />
        )}
        <label>Nombre (opcional)
          <input name={nombre('nombre')} maxLength={60} value={fila.nombre} placeholder={fila.unidad === 'G' ? 'Bolsa' : 'Unidad'} onChange={(e) => actualizar('nombre')(e.target.value)} />
        </label>
        <CampoNumero etiqueta="Precio sin IVA (USD)" nombre={nombre('precio')} valor={fila.precio} alCambiar={actualizar('precio')} min="0.01" step="0.01" />
        <CampoNumero etiqueta={`Precio con IVA ${IVA_PRODUCTO_NUEVO} % (USD)`} nombre={nombre('precio_iva')} valor={fila.precioIva} alCambiar={actualizar('precioIva')} min="0.01" step="0.01" />
        <CampoNumero etiqueta="Stock" nombre={nombre('stock')} valor={fila.stock} alCambiar={actualizar('stock')} min="0" step="1" inputMode="numeric" />
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      {puedeQuitar && <button type="button" className="chip" onClick={() => quitar(fila.id)}>Quitar presentación {indice + 1}</button>}
    </fieldset>
  );
}

function useFilas() {
  const siguiente = useRef(2);
  const [filas, setFilas] = useState([presentacionVacia(1)]);
  return {
    filas,
    agregar: () => setFilas((actuales) => [...actuales, presentacionVacia(siguiente.current++)]),
    quitar: (id) => setFilas((actuales) => actuales.filter((f) => f.id !== id)),
    cambiar: (id, cambios) => setFilas((actuales) => actuales.map((f) => (f.id === id ? { ...f, ...cambios } : f))),
    reiniciar: () => setFilas([presentacionVacia(siguiente.current++)]),
  };
}

function NuevoProducto({ catalogos, alCrear }) {
  const [abierto, setAbierto] = useState(false);
  const filas = useFilas();
  const formulario = useFormulario(async (datos, form) => {
    alCrear(await crearProducto(datos, filas.filas));
    form.reset();
    filas.reiniciar();
    setAbierto(false);
  });
  if (!abierto) return <button className="btn" type="button" onClick={() => setAbierto(true)}>Añadir producto</button>;
  return (
    <FormularioContexto.Provider value={formulario.contexto}>
      <form className="panel admin-form" noValidate onSubmit={formulario.alEnviar} aria-labelledby="titulo-nuevo-producto">
        <h2 id="titulo-nuevo-producto">Nuevo producto</h2>
        <div className="fields">
          <Campo etiqueta="Nombre" nombre="nombre" minLength={3} maxLength={100} />
          <SelectorCampo etiqueta="Categoría" nombre="categoria" vacio="--Selecciona una categoría--" opciones={catalogos.categorias.map((c) => [c.codigo, c.nombre])} />
        </div>
        <AreaTexto etiqueta="Descripción" nombre="descripcion" minimo={10} maximo={1000} rows={4} ayuda="Puedes usar apartados como «Origen: …» o «Preparación recomendada: …»; aparecen como pestañas en el detalle." />
        <Campo etiqueta="Imagen (dirección https, opcional)" nombre="imagen" tipo="url" requerido={false} maxLength={500} />
        <h3>Presentaciones</h3>
        {formulario.errores.presentaciones && <p className="field-error" role="alert">{formulario.errores.presentaciones}</p>}
        {filas.filas.map((fila, indice) => (
          <FilaNueva key={fila.id} fila={fila} indice={indice} unidades={catalogos.unidades} moliendas={catalogos.moliendas}
            cambiar={filas.cambiar} quitar={filas.quitar} puedeQuitar={filas.filas.length > 1} error={formulario.errores[`presentaciones.${indice}`]} />
        ))}
        <div className="buttons">
          <button className="btn secondary" type="button" onClick={filas.agregar} disabled={filas.filas.length >= 12}>Añadir otra presentación</button>
        </div>
        <div className="buttons">
          <button className="btn" disabled={formulario.enviando}>{formulario.enviando ? 'Guardando…' : 'Guardar producto'}</button>
          <button className="btn secondary" type="button" onClick={() => setAbierto(false)}>Cancelar</button>
        </div>
      </form>
    </FormularioContexto.Provider>
  );
}

function FilaPresentacion({ presentacion, iva, alGuardar }) {
  const [valores, setValores] = useState(() => valoresPresentacion(presentacion, iva));
  const cambiarValor = (campo) => (e) => setValores((actuales) => enlazarPrecios(actuales, campo, e.target.value, iva));
  const [guardar, guardando] = useAccion(async () => {
    const actualizada = await guardarPresentacion(presentacion, valores);
    setValores(valoresPresentacion(actualizada, iva));
    alGuardar(actualizada);
  });
  const descripcion = describirPresentacion(presentacion);
  const bajo = presentacion.estado === 'A' && Number(presentacion.stock || 0) < STOCK_BAJO;
  return (
    <tr className={bajo ? 'low-stock' : undefined}>
      <th scope="row">{descripcion}<span className="admin-code">{presentacion.codigo}</span>{bajo && <span className="unread-mark">Stock bajo</span>}</th>
      <td><input type="number" min="0.01" step="0.01" aria-label={`Precio sin IVA de ${descripcion}`} value={valores.precio} onChange={cambiarValor('precio')} /></td>
      <td><input type="number" min="0.01" step="0.01" aria-label={`Precio con IVA de ${descripcion}`} value={valores.precioIva} onChange={cambiarValor('precioIva')} /></td>
      <td><input type="number" min="0" step="1" inputMode="numeric" aria-label={`Stock de ${descripcion}`} value={valores.stock} onChange={cambiarValor('stock')} /></td>
      <td><button className="chip" type="button" disabled={guardando} onClick={guardar} aria-label={`Guardar ${descripcion}`}>{guardando ? 'Guardando…' : 'Guardar'}</button></td>
    </tr>
  );
}

function AccionesProducto({ producto, alEliminar, alReactivar }) {
  const [confirmando, setConfirmando] = useState(false);
  const [eliminar, eliminando] = useAccion(async () => alEliminar(producto, await eliminarProducto(producto)));
  const [reactivar, reactivando] = useAccion(async () => alReactivar(await reactivarProducto(producto)));
  if (producto.estado !== 'A') return <button className="btn secondary" type="button" disabled={reactivando} onClick={reactivar}>Volver a vender</button>;
  if (!confirmando) return <button className="btn secondary" type="button" onClick={() => setConfirmando(true)}>Eliminar</button>;
  return (
    <div className="buttons" role="group" aria-label={`Confirmar eliminación de ${producto.nombre}`}>
      <span>¿Eliminar «{producto.nombre}»?</span>
      <button className="btn danger" type="button" disabled={eliminando} onClick={eliminar}>Sí, eliminar</button>
      <button className="btn secondary" type="button" onClick={() => setConfirmando(false)}>Cancelar</button>
    </div>
  );
}

function ProductoAdmin({ producto, alCambiarPresentacion, alEliminar, alReactivar }) {
  const imagen = imagenProducto({ id: idProducto(producto.codigo), image: imagenSegura(producto.imagen) });
  return (
    <article className={`panel admin-product ${producto.estado !== 'A' ? 'is-inactive' : ''}`}>
      <div className="admin-product-head">
        <img src={imagen} alt="" loading="lazy" />
        <div>
          <h3>{producto.nombre}</h3>
          <p className="demo-note">{producto.codigo} · {producto.categoria_nombre} · IVA {producto.iva ?? 0} % · {stockTotal(producto)} unidades en total</p>
        </div>
        <span className={`status ${producto.estado === 'A' ? 'estado-resuelta' : 'estado-espera'}`}>{producto.estado === 'A' ? 'A la venta' : 'Desactivado'}</span>
      </div>
      <table className="admin-table">
        <caption className="sr-only">Presentaciones de {producto.nombre}</caption>
        <thead><tr><th scope="col">Presentación</th><th scope="col">Precio sin IVA (USD)</th><th scope="col">Precio con IVA {producto.iva ?? 0} % (USD)</th><th scope="col">Stock</th><th scope="col"><span className="sr-only">Acción</span></th></tr></thead>
        <tbody>
          {producto.presentaciones.map((p) => <FilaPresentacion key={p.codigo} presentacion={p} iva={Number(producto.iva ?? 0)} alGuardar={alCambiarPresentacion} />)}
        </tbody>
      </table>
      <AccionesProducto producto={producto} alEliminar={alEliminar} alReactivar={alReactivar} />
    </article>
  );
}

function coincide(producto, { texto, estado, categoria }) {
  const busqueda = `${producto.nombre} ${producto.codigo}`.toLowerCase();
  return (!texto || busqueda.includes(texto.toLowerCase())) && (!estado || producto.estado === estado) && (!categoria || producto.categoria === categoria);
}

function Filtros({ filtros, setFiltros, categorias, cantidad }) {
  const cambiar = (campo) => (e) => setFiltros({ ...filtros, [campo]: e.target.value });
  return (
    <div className="panel admin-filters" role="search">
      <label>Buscar<input type="search" value={filtros.texto} placeholder="Nombre o código" onChange={cambiar('texto')} /></label>
      <label>Estado<select value={filtros.estado} onChange={cambiar('estado')}>{FILTROS_ESTADO.map(([v, t]) => <option key={t} value={v}>{t}</option>)}</select></label>
      <label>Categoría<select value={filtros.categoria} onChange={cambiar('categoria')}><option value="">Todas</option>{categorias.map((c) => <option key={c.codigo} value={c.codigo}>{c.nombre}</option>)}</select></label>
      <p role="status" aria-live="polite">{cantidad} productos</p>
    </div>
  );
}

function Resumen({ productos }) {
  const activos = productos.filter((p) => p.estado === 'A');
  const bajos = activos.flatMap((p) => p.presentaciones).filter((v) => v.estado === 'A' && Number(v.stock || 0) < STOCK_BAJO).length;
  return (
    <div className="admin-summary">
      <div className="panel"><strong>{activos.length}</strong><span>a la venta</span></div>
      <div className="panel"><strong>{productos.length - activos.length}</strong><span>desactivados</span></div>
      <div className="panel"><strong>{bajos}</strong><span>presentaciones con stock bajo (menos de {STOCK_BAJO})</span></div>
    </div>
  );
}

function ContenidoInventario() {
  const { datos, error, cargando, reemplazar } = useCarga(cargarInventario, []);
  const [filtros, setFiltros] = useState({ texto: '', estado: 'A', categoria: '' });
  const visibles = useMemo(() => (datos ? datos.productos.filter((p) => coincide(p, filtros)) : []), [datos, filtros]);
  if (cargando && !datos) return <p role="status">Cargando productos…</p>;
  if (error) return <p role="alert">{error}</p>;
  const conProductos = (productos) => reemplazar({ ...datos, productos });
  const sustituir = (actualizado) => conProductos(datos.productos.map((p) => (p.codigo === actualizado.codigo ? actualizado : p)));
  const alCambiarPresentacion = (cambio) => conProductos(datos.productos.map((p) => (p.codigo !== cambio.producto ? p : {
    ...p, presentaciones: p.presentaciones.map((v) => (v.codigo === cambio.codigo ? { ...v, stock: cambio.stock, precio: cambio.precio } : v)),
  })));
  const alEliminar = (producto, modo) => (modo === 'eliminado'
    ? conProductos(datos.productos.filter((p) => p.codigo !== producto.codigo))
    : sustituir({ ...producto, estado: 'I', presentaciones: producto.presentaciones.map((v) => ({ ...v, estado: 'I' })) }));
  return (
    <>
      <Resumen productos={datos.productos} />
      <NuevoProducto catalogos={datos} alCrear={(producto) => conProductos([...datos.productos, producto])} />
      <Filtros filtros={filtros} setFiltros={setFiltros} categorias={datos.categorias} cantidad={visibles.length} />
      {visibles.length
        ? visibles.map((p) => <ProductoAdmin key={p.codigo} producto={p} alCambiarPresentacion={alCambiarPresentacion} alEliminar={alEliminar} alReactivar={sustituir} />)
        : <Vacio titulo="No hay productos con esos filtros" texto="Cambia la búsqueda o el estado." />}
    </>
  );
}

export function Inventario() {
  const { profile, soporte } = useEstado();
  if (!profile) return <PaginaVacia titulo="Productos e inventario" texto="Inicia sesión con una cuenta de administrador."><Boton ruta="login">Iniciar sesión</Boton></PaginaVacia>;
  if (!esAdministrador(soporte.roles)) return <PaginaVacia titulo="Productos e inventario" texto="Esta sección es solo para administradores."><Boton ruta="cuenta">Volver a mi cuenta</Boton></PaginaVacia>;
  return (
    <div className="wrap">
      <Migas niveles={[{ texto: 'Mi cuenta', ruta: 'cuenta' }, { texto: 'Productos e inventario' }]} />
      <h1 className="page-title">Productos e inventario</h1>
      <div className="account">
        <MenuCuenta activa="inventario" />
        <div className="stack"><ContenidoInventario /></div>
      </div>
    </div>
  );
}
