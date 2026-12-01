import { useEffect, useState } from 'react';
import { useEstado } from '../hooks/useEstado.js';
import { consultarPendiente, guardarPendiente } from '../../modelos/estado.js';
import { Boton } from '../componentes/Enlace.jsx';
import { PaginaVacia } from '../componentes/Comunes.jsx';
import { DetallePedido } from './Pedidos.jsx';

// El comprobante (marca y últimos 4 dígitos) se guarda al pagar y se muestra una sola vez.
function useComprobante() {
  const [comprobante, setComprobante] = useState(null);
  useEffect(() => {
    const guardado = consultarPendiente('comprobante');
    if (guardado) setComprobante(guardado);
    return () => guardarPendiente('comprobante', null);
  }, []);
  return comprobante;
}

export function Confirmacion({ ruta }) {
  const { orders, lastOrder } = useEstado();
  const comprobante = useComprobante();
  const pedido = orders.find((o) => o.number === ruta.params.get('id')) || lastOrder;
  if (!pedido) return <PaginaVacia titulo="Aún no has realizado un pedido"><Boton ruta="tienda">Explorar productos</Boton></PaginaVacia>;
  return (
    <div className="wrap narrow">
      <section className="section center">
        <div className="success">✓</div>
        <h1 className="page-title">¡Gracias por tu compra!</h1>
        <p>Tu pedido de prueba ha sido registrado correctamente.</p>
        {comprobante && <p className="payment-receipt">Pago aprobado con {comprobante.marca} terminada en {comprobante.ultimos} · Simulación sin cargo real</p>}
        <div className="eyebrow">PEDIDO #{pedido.number}</div>
      </section>
      <DetallePedido pedido={pedido} />
      <div className="buttons centered-buttons">
        <Boton ruta={`pedidos?id=${pedido.number}`}>Ver mi pedido</Boton>
        <Boton ruta="tienda" secundario>Seguir comprando</Boton>
      </div>
    </div>
  );
}
