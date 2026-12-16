import { useState } from 'react';
import { salirDeCuenta } from '../../controladores/acceso.js';
import { obtenerBaseDatos, resultadoConsulta } from '../../modelos/supabase.js';
import { useAccion } from '../hooks/useAccion.js';
import { useCarga } from '../hooks/useCarga.js';

const llamar = (nombre, datos) => resultadoConsulta(obtenerBaseDatos().rpc(nombre, datos && { p_datos: datos }));

function Existencias({ producto, variante, seleccionar, guardando }) {
  return <>
    <input type="hidden" name="codigo" value={producto.codigo} />
    <label>Presentación
      <select name="variante" required disabled={guardando} value={variante.codigo} onChange={e => seleccionar(e.target.value)}>
        {producto.variantes.map(x => <option value={x.codigo} key={x.codigo}>{x.nombre} · {x.codigo}</option>)}
      </select>
    </label>
    <input type="hidden" name="version_variante" value={variante.version} />
    <div className="resumen-estado">Stock actual <strong>{variante.stock ?? 'Sin registrar'}</strong></div>
    <label>Nuevo stock (unidades)
      <input key={variante.codigo} name="stock" required type="number" inputMode="numeric" min="0" step="1" max="9999999"
        disabled={guardando} placeholder="Cantidad total disponible" />
    </label>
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
  const [codigoVariante, seleccionar] = useState('');
  const variante = actual?.variantes?.find(v => v.codigo === codigoVariante) || actual?.variantes?.[0];
  const finalizada = !bodega && actual?.estado === 'Entregado';
  async function enviar(evento) {
    evento.preventDefault();
    if (guardando || finalizada || (bodega && !variante)) return;
    const campos = Object.fromEntries(new window.FormData(evento.currentTarget));
    guardar(true);
    informar('');
    try {
      const respuesta = await llamar(bodega ? 'bodega_guardar_producto' : 'repartidor_cambiar_estado', campos);
      if (bodega) elegir(respuesta);
      informar(bodega ? 'Stock actualizado.' : 'Estado registrado.');
      await recargar();
    } catch (e) { informar(e.message); }
    finally { guardar(false); }
  }
  return <>
    <div className="personal-bar">
      <h1>{bodega ? 'Control de stock' : 'Mis entregas'}</h1>
      <button className="btn secondary" disabled={guardando || cargando} onClick={() => { informar(''); recargar(); }}>Actualizar lista</button>
    </div>
    <p role="status">{cargando ? 'Cargando…' : error || aviso}</p>
    {!cargando && datos && (!lista.length ? <p className="panel">{bodega ? 'No hay productos activos con presentaciones.' : 'No tienes entregas asignadas.'}</p> : <>
      <label>{bodega ? 'Producto' : 'Entrega asignada'}
        <select id="registro-personal" disabled={guardando} value={actual ? id(actual) : ''} onChange={e => { elegir(e.target.value); seleccionar(''); informar(''); }}>
          {bodega && <option value="">Selecciona un producto</option>}
          {lista.map(x => <option key={id(x)} value={id(x)}>{bodega ? x.nombre : 'Pedido ' + x.pedido} · {id(x)}</option>)}
        </select>
      </label>
      {actual && <form className="panel" key={id(actual)} onSubmit={enviar}>
        {bodega ? <Existencias producto={actual} variante={variante} seleccionar={v => { seleccionar(v); informar(''); }} guardando={guardando} /> : <Entrega entrega={actual} estados={datos.estados} />}
        {!finalizada && <button className="btn" disabled={guardando} type="submit">
          {guardando ? 'Guardando…' : bodega ? 'Actualizar stock' : 'Añadir estado'}
        </button>}
      </form>}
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
        <button type="button" className="btn secondary" key={r} onClick={() => cambiar(r)}>{r === 'BODEGA' ? 'Ver stock' : 'Ver entregas'}</button>)}
      <button className="btn secondary" onClick={salir} disabled={ocupado}>Cerrar sesión</button>
    </div>
    <Panel key={rol} bodega={rol === 'BODEGA'} />
  </main>;
}
