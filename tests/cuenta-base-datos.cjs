const assert = require('node:assert/strict');
const { crearBaseCuenta } = require('./cuenta-base.cjs');

async function probar() {
  const db = await crearBaseCuenta();
  try {
    const operar = async (accion, datos) => (await db.query('select public.tienda_operacion($1,$2::jsonb) as resultado', [accion, JSON.stringify(datos)])).rows[0].resultado;
    const cuenta = async () => (await db.query('select public.tienda_cuenta() as datos')).rows[0].datos;
    const predeterminada = async () => (await cuenta()).direcciones.filter((d) => d.dir_predeterminada).map((d) => d.dir_codigo__);
    let secuencia = 0;
    const pedido = (extra = {}) => ({ solicitud: `40000000-0000-0000-0000-${String(++secuencia).padStart(12, '0')}`,
      nombre: 'Uno Cliente', telefono: '0999999999', provincia: 'Loja', ciudad: 'Loja', direccion: 'Texto manipulado', referencia: '',
      direccion_codigo: 'D1', metodo: 'TARJDEMO', simulacion: 'APROBADO', ...extra });
    const tarjeta = { marca: 'Visa', ultimos: '4242', mes: 12, anio: new Date().getFullYear() + 3, tipo: 'Débito' };
    assert.deepEqual(await predeterminada(), ['D1'], 'migra una predeterminada para cuentas existentes');
    await operar('direccion_predeterminada', { codigo: 'D2' });
    assert.deepEqual(await predeterminada(), ['D2']);
    await assert.rejects(operar('direccion_predeterminada', { codigo: 'D3' }), /no encontrada/);
    await assert.rejects(operar('eliminar_direccion', { codigo: 'D3' }), /no encontrada/);
    await operar('eliminar_direccion', { codigo: 'D2' });
    assert.deepEqual(await predeterminada(), ['D1'], 'restaura otra al eliminar');
    const direccion = await operar('direccion', { provincia: 'Loja', ciudad: 'Loja', direccion: 'Nueva casa', referencia: '', predeterminada: true });
    assert.deepEqual(await predeterminada(), [direccion.codigo]);
    await assert.rejects(operar('direccion', { codigo: 'D3', provincia: 'Loja', ciudad: 'Loja', direccion: 'No autorizado' }), /no encontrada/);
    await operar('carrito', { presentacion: 'V0000101', cantidad: 1 });
    await assert.rejects(operar('pedido', pedido({ direccion_codigo: 'D3' })), /no encontrada/);
    await assert.rejects(operar('pedido', pedido({ guardar_tarjeta: true, tarjeta: { ...tarjeta, ultimos: '4242424242424242' } })), /Revisa/);
    await assert.rejects(operar('pedido', pedido({ guardar_tarjeta: true, tarjeta: { ...tarjeta, mes: 13 } })), /vencimiento/);
    await assert.rejects(operar('pedido', pedido({ guardar_tarjeta: true, tarjeta, simulacion: 'RECHAZADO' })), /rechazado/);
    assert.equal((await cuenta()).tarjetas.length, 0, 'rechazo no guarda datos');
    const datos = pedido({ guardar_tarjeta: true, tarjeta, direccion_predeterminada: true });
    const creado = await operar('pedido', datos);
    assert.deepEqual(await operar('pedido', datos), creado, 'reintento idempotente');
    let actual = await cuenta();
    assert.equal(actual.direcciones.length, 2, 'no duplica una dirección guardada');
    assert.equal(actual.tarjetas.length, 1);
    assert.equal(actual.tarjetas[0].predeterminada, true);
    assert.equal(actual.pedidos[0].resumen.direccion, 'Casa uno', 'resuelve dirección en servidor');
    assert.equal(actual.pedidos[0].pagos[0].estado, 'SIMULADO', 'no declara un cargo bancario');
    assert.equal(actual.tarjetas[0].usr_codigo__, undefined);
    const codigoTarjeta = actual.tarjetas[0].codigo;
    await operar('direccion', { codigo: 'D1', provincia: 'Loja', ciudad: 'Loja', direccion: 'Casa editada', referencia: '' });
    assert.equal((await cuenta()).pedidos[0].resumen.direccion, 'Casa uno', 'historial inmutable');
    await assert.rejects(operar('eliminar_direccion', { codigo: 'D1' }), /vinculada/);
    await operar('carrito', { presentacion: 'V0000101', cantidad: 1 });
    await operar('pedido', pedido({ tarjeta_codigo: codigoTarjeta }));
    assert.equal((await cuenta()).tarjetas.length, 1);
    assert.equal((await cuenta()).direcciones.length, 2);
    await operar('carrito', { presentacion: 'V0000101', cantidad: 1 });
    await operar('pedido', pedido({ guardar_tarjeta: true, tarjeta: { ...tarjeta, marca: 'Mastercard', ultimos: '4444', tipo: 'Crédito' } }));
    actual = await cuenta();
    const segunda = actual.tarjetas.find((t) => t.codigo !== codigoTarjeta).codigo;
    await operar('tarjeta_predeterminada', { codigo: segunda });
    assert.equal((await cuenta()).tarjetas[0].codigo, segunda);
    await operar('eliminar_tarjeta', { codigo: segunda });
    assert.equal((await cuenta()).tarjetas[0].predeterminada, true);
    await db.exec("select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false)");
    assert.deepEqual((await cuenta()).tarjetas, []);
    for (const accion of ['eliminar_tarjeta', 'tarjeta_predeterminada']) {
      await assert.rejects(operar(accion, { codigo: codigoTarjeta }), /no encontrada/);
    }
    await operar('carrito', { presentacion: 'V0000101', cantidad: 1 });
    await assert.rejects(operar('pedido', pedido({ direccion_codigo: 'D3', tarjeta_codigo: codigoTarjeta })), /no encontrada/);
    await assert.rejects(db.query('select * from public.tarjeta_guardada'), /permission/);
    await assert.rejects(db.query("select tienda_privado.predeterminar_direccion('U1','D1')"), /permission/);
    await db.exec("reset role; update public.tarjeta_guardada set anio=2000; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)");
    await operar('carrito', { presentacion: 'V0000101', cantidad: 1 });
    await assert.rejects(operar('pedido', pedido({ tarjeta_codigo: codigoTarjeta })), /vencida/);
    await operar('eliminar_tarjeta', { codigo: codigoTarjeta });
    await operar('pedido', pedido());
    assert.equal((await cuenta()).tarjetas.length, 0, 'sin consentimiento no guarda');
    await db.exec('reset role; set role anon;');
    await assert.rejects(cuenta(), /permission/);
    await assert.rejects(operar('direccion_predeterminada', { codigo: 'D1' }), /permission/);
    console.log('Cuenta en PostgreSQL: predeterminadas, reutilización, historial, consentimiento, tarjetas, vencimiento, idempotencia y aislamiento entre cuentas correctos.');
  } finally { await db.close(); }
}
probar().catch((e) => { console.error(e); process.exitCode = 1; });
