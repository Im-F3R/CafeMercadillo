import { useState } from 'react';
import { salirDeCuenta } from '../../controladores/acceso.js';
import { obtenerBaseDatos, resultadoConsulta } from '../../modelos/supabase.js';
import { useAccion } from '../hooks/useAccion.js';
import { useCarga } from '../hooks/useCarga.js';

const llamar = (nombre, datos) => resultadoConsulta(obtenerBaseDatos().rpc(nombre, datos && { p_datos: datos }));

function Producto({ producto: p, categorias }) {
  const variantes = p?.variantes || [];
  const opciones = Object.entries(categorias).filter(([c]) => !p || (c === 'CAF') === (p.categoria === 'CAF'));
  const [categoria, elegirCategoria] = useState(p?.categoria || opciones[0]?.[0]);
  const [codigo, elegirVariante] = useState(variantes[0]?.codigo);
  const v = variantes.find(x => x.codigo === codigo);
  return <>
    <h2>{p ? 'Actualizar producto' : 'Añadir producto'}</h2>
    {p && <>
      <input type="hidden" name="codigo" value={p.codigo} />
      <input type="hidden" name="version" value={p.version} />
    </>}
    <div className="fields">
      <label>Nombre<input name="nombre" required maxLength={100} defaultValue={p?.nombre} /></label>
      <label>Categoría<select name="categoria" required value={categoria} onChange={e => elegirCategoria(e.target.value)}>
        {opciones.map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}
      </select></label>
    </div>
    <label>Descripción<textarea name="descripcion" required rows={5} maxLength={1000} defaultValue={p?.descripcion} /></label>
    <label>Imagen del producto (URL HTTPS)<input type="url" pattern="https://.+" required name="imagen" maxLength={500} defaultValue={p?.imagen} /></label>
    {!p && categoria === 'CAF' && <div className="fields">
      <label>Peso<select name="peso">{[250,450,900].map(g => <option key={g} value={g}>{g} g</option>)}</select></label>
      <label>Presentación<select name="molienda">
        <option value="MOLIDO_MEDIA">Molido medio</option><option value="MOLIDO_FINA">Molido fino</option>
        <option value="MOLIDO_GRUESA">Molido grueso</option><option value="EN_GRANO">En grano</option>
      </select></label>
    </div>}
    {p && <label>Presentación<select name="variante" required value={codigo} onChange={e => elegirVariante(e.target.value)}>
      {variantes.map(x => <option value={x.codigo} key={x.codigo}>{x.nombre} · {x.codigo}</option>)}
    </select></label>}
    {v && <input type="hidden" name="version_variante" value={v.version} />}
    <div className="fields" key={codigo}>
      <label>Precio sin IVA (USD)<input type="number" required name="precio" step="0.01" min="0.01" max="99999999.99" defaultValue={v?.precio} /></label>
      <label>Existencias<input name="stock" required type="number" min="0" max="9999999" defaultValue={v?.stock} /></label>
    </div>
    <label>IVA (%)<input name="iva" type="number" min="0" max="100" step="0.01" required defaultValue={p?.iva ?? 15} /></label>
  </>;
}

function Entrega({ entrega: e, estados }) {
  return <>
    <h2>Pedido {e.pedido}</h2>
    <div className="resumen-estado">
      <p>{e.receptor} · {e.telefono}</p>
      <p>Estado actual <strong>{e.estado || 'Sin estado registrado'}</strong></p>
    </div>
    <input type="hidden" name="entrega" value={e.entrega} />
    <input type="hidden" name="version" value={e.version} />
    {e.estado === 'Entregado' ? <p>Entrega finalizada.</p> : <>
      <label>Nuevo estado<select name="estado" defaultValue="" required>
        <option value="" disabled>Selecciona un estado</option>
        {estados.filter(s => s !== e.estado).map(s => <option key={s}>{s}</option>)}
      </select></label>
      <label>Observación (opcional)<textarea name="observacion" rows={3} maxLength={500} /></label>
    </>}
  </>;
}

function Panel({ bodega }) {
  const { datos, error, cargando, recargar } = useCarga(() => llamar(bodega ? 'bodega_catalogo' : 'repartidor_panel'), [bodega]);
  const [seleccion, elegir] = useState('');
  const [aviso, informar] = useState('');
  const [guardando, guardar] = useState(false);
  const lista = datos ? (bodega ? datos.productos : datos.entregas) : [];
  const id = x => bodega ? x.codigo : x.entrega;
  const actual = lista.find(x => id(x) === seleccion) || (bodega ? null : lista[0]);
  const finalizada = !bodega && actual?.estado === 'Entregado';
  async function enviar(evento) {
    evento.preventDefault();
    if (guardando || finalizada) return;
    const campos = Object.fromEntries(new window.FormData(evento.currentTarget));
    guardar(true);
    informar('');
    try {
      const respuesta = await llamar(bodega ? 'bodega_guardar_producto' : 'repartidor_cambiar_estado', campos);
      if (bodega) elegir(respuesta);
      informar(bodega ? 'Producto guardado.' : 'Estado registrado.');
      await recargar();
    } catch (e) { informar(e.message); }
    finally { guardar(false); }
  }
  return <>
    <div className="personal-bar">
      <h1>{bodega ? 'Gestión de productos' : 'Mis entregas'}</h1>
      <button className="btn secondary" disabled={guardando || cargando} onClick={() => { informar(''); recargar(); }}>Actualizar lista</button>
    </div>
    <p role="status">{cargando ? 'Cargando…' : error || aviso}</p>
    {!cargando && datos && (!bodega && !lista.length ? <p className="panel">No tienes entregas asignadas.</p> : <>
      <label>{bodega ? 'Producto' : 'Entrega asignada'}
        <select id="registro-personal" disabled={guardando} value={actual ? id(actual) : ''} onChange={e => { elegir(e.target.value); informar(''); }}>
          {bodega && <option value="">+ Añadir producto</option>}
          {lista.map(x => <option key={id(x)} value={id(x)}>{bodega ? x.nombre : 'Pedido ' + x.pedido} · {id(x)}</option>)}
        </select>
      </label>
      <form className="panel" key={actual ? id(actual) : 'nuevo'} onSubmit={enviar}>
        {bodega ? <Producto producto={actual} categorias={datos.categorias} /> : <Entrega entrega={actual} estados={datos.estados} />}
        {!finalizada && <button className="btn" disabled={guardando} type="submit">
          {guardando ? 'Guardando…' : bodega ? (actual ? 'Guardar cambios' : 'Añadir producto') : 'Añadir estado'}
        </button>}
      </form>
    </>)}
  </>;
}

export function Personal({ roles }) {
  const [rol, cambiar] = useState(roles[0]);
  const [salir, ocupado] = useAccion(salirDeCuenta);
  return <main id="app" className="personal" tabIndex={-1}>
    <div className="personal-bar">
      <strong className="personal-marca">Café Mercadillo</strong>
      {roles.map(r => r === rol ? <strong key={r}>{r === 'BODEGA' ? 'Bodega' : 'Reparto'}</strong> :
        <button type="button" className="btn secondary" key={r} onClick={() => cambiar(r)}>{r === 'BODEGA' ? 'Ver productos' : 'Ver entregas'}</button>)}
      <button className="btn secondary" onClick={salir} disabled={ocupado}>Cerrar sesión</button>
    </div>
    <Panel key={rol} bodega={rol === 'BODEGA'} />
  </main>;
}
