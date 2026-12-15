// IVA del 15 %: precios guardados sin IVA y el impuesto sumado al pagar (calculado en PostgreSQL).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { crearBaseCuenta } = require('./cuenta-base.cjs');
const { aplicarModelo } = require('./modelo-base.cjs');

const MIGRACION = fs.readFileSync('supabase/migrations/20261208120000_iva_separado.sql', 'utf8');

async function aplicarMigracion(db) {
  await db.exec('reset role');
  await db.exec(MIGRACION);
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);`);
}

async function leer(db, sql, parametros = []) {
  await db.exec('reset role');
  const filas = (await db.query(sql, parametros)).rows;
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);`);
  return filas;
}

async function probar() {
  const db = await crearBaseCuenta({ modelo: false });
  try {
    const operar = async (accion, datos) => (await db.query('select public.tienda_operacion($1,$2::jsonb) as resultado', [accion, JSON.stringify(datos)])).rows[0].resultado;
    const cuenta = async () => (await db.query('select public.tienda_cuenta() as datos')).rows[0].datos;
    let secuencia = 0;
    const pedido = () => ({ solicitud: `50000000-0000-0000-0000-${String(++secuencia).padStart(12, '0')}`,
      nombre: 'Uno Cliente', telefono: '0999999999', provincia: 'Loja', ciudad: 'Loja', direccion: 'Casa uno', referencia: '',
      direccion_codigo: 'D1', metodo: 'TARJDEMO', simulacion: 'APROBADO' });

    const [antes] = await leer(db, "select pre_precio__::float as precio from public.presentacion where pre_codigo__ = 'V0000101'");
    await aplicarMigracion(db);
    const [despues] = await leer(db, `select v.pre_precio__::float as precio, p.prd_iva_porcentaje__::float as iva
      from public.presentacion v join public.producto p using (prd_codigo__) where v.pre_codigo__ = 'V0000101'`);
    assert.equal(antes.precio, 8.5);
    assert.deepEqual(despues, { precio: 7.39, iva: 15 }, 'precio sin IVA = 8,50 / 1,15');
    await aplicarMigracion(db);
    const [repetida] = await leer(db, "select pre_precio__::float as precio from public.presentacion where pre_codigo__ = 'V0000101'");
    assert.equal(repetida.precio, 7.39, 'ejecutar la migración otra vez no vuelve a bajar el precio');
    const [sinConvertir] = await leer(db, 'select count(*)::int as n from public.producto where prd_iva_porcentaje__ <> 15');
    assert.equal(sinConvertir.n, 0);

    // La migración del modelo (posterior al IVA) conserva el cálculo del impuesto con los nombres nuevos.
    await db.exec('reset role');
    await aplicarModelo(db);
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);`);

    await operar('carrito', { presentacion: 'V0000101', cantidad: 2 });
    await operar('pedido', pedido());
    let [ultimo] = (await cuenta()).pedidos;
    assert.equal(ultimo.total, 20.5, '2 × 7,39 = 14,78 + IVA 2,22 + envío 3,50');
    assert.deepEqual([ultimo.resumen.subtotal, ultimo.resumen.iva, ultimo.resumen.envio], [14.78, 2.22, 3.5]);
    assert.equal(ultimo.resumen.items[0].iva_porcentaje, 15);
    assert.equal(ultimo.pagos[0].monto, 20.5, 'el pago incluye el IVA');
    const [guardado] = await leer(db, 'select ped_iva::float as iva, ped_subtotal::float as subtotal, ped_total::float as total from public.pedido where ped_codigo = $1', [ultimo.codigo]);
    assert.deepEqual(guardado, { iva: 2.22, subtotal: 14.78, total: 20.5 });
    const [cobro] = await leer(db, 'select orc_monto::float as monto from public.orden_cobro where ped_codigo = $1', [ultimo.codigo]);
    assert.equal(cobro.monto, 20.5);

    await operar('carrito', { presentacion: 'V0000101', cantidad: 5 });
    await operar('pedido', pedido());
    [ultimo] = (await cuenta()).pedidos.filter((p) => p.codigo !== guardado.codigo).sort((a, b) => b.codigo.localeCompare(a.codigo));
    assert.deepEqual([ultimo.resumen.subtotal, ultimo.resumen.iva, ultimo.resumen.envio, ultimo.total], [36.95, 5.54, 0, 42.49],
      'envío gratis desde $35 con IVA incluido');
  } finally {
    await db.close();
  }
  console.log('IVA en PostgreSQL: precios sin IVA (÷ 1,15), migración repetible, IVA del 15 % sumado al pedido, cobro y pago, y envío gratis correctos.');
}

probar().catch((error) => { console.error(error); process.exit(1); });
