// Prueba la API Express (Modelo, Controlador, Routes, Middleware) contra PostgreSQL aislado en PGlite.
const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { aplicarModelo } = require('./modelo-base.cjs');

const ADMIN = '00000000-0000-0000-0000-0000000000a1';
const CLIENTE = '00000000-0000-0000-0000-0000000000c1';

async function crearBase() {
  const db = new PGlite();
  await db.exec(fs.readFileSync('tests/esquema-base.sql', 'utf8'));
  await db.exec(fs.readFileSync('database/catalogo-demostracion.sql', 'utf8'));
  await db.exec(`alter table public.usuario add column usr_auth_id uuid;
    insert into public.rol values (1, 'CLIENTE', 'Comprador', 'A'), (2, 'ADMIN', 'Administración', 'A');
    insert into public.usuario values
      ('U1', 'Admin', 'admin@example.test', '0999999999', 'x', current_date, 'A', '${ADMIN}'),
      ('U2', 'Cliente', 'cliente@example.test', '0999999998', 'x', current_date, 'A', '${CLIENTE}');
    insert into public.usuario_rol values (1, 'U1', current_date), (2, 'U1', current_date), (1, 'U2', current_date);
    insert into public.favorito values ('U2', 'P0000001', current_date);
    insert into public.carrito values ('C1', 'U2', current_date, current_date, 'A');
    insert into public.detalle_carrito values ('V0000101', 'C1', 1, current_date);`);
  await aplicarModelo(db);
  return db;
}

// El pool real de pg se sustituye por la base aislada; el resto del servidor no cambia.
function conectarPool(db) {
  const pool = require('../servidor/Modelo/conexion');
  pool.query = (sql, parametros) => db.query(sql, parametros);
  pool.connect = async () => ({ query: (sql, parametros) => db.query(sql, parametros), release() {} });
}

function simularSesiones() {
  const SesionModelo = require('../servidor/Modelo/sesionModelo');
  SesionModelo.usuarioDeToken = async (token) => {
    if (token === 'token-caido') throw new Error('Supabase Auth respondió 500');
    return { 'token-admin': { id: ADMIN, email: 'admin@example.test' }, 'token-cliente': { id: CLIENTE, email: 'cliente@example.test' } }[token] || null;
  };
}

function crearCliente(base) {
  return async (metodo, ruta, { token, cuerpo, crudo } = {}) => {
    const cabeceras = { 'Content-Type': 'application/json' };
    if (token) cabeceras.Authorization = `Bearer ${token}`;
    const respuesta = await fetch(base + ruta, { method: metodo, headers: cabeceras, body: crudo ?? (cuerpo === undefined ? undefined : JSON.stringify(cuerpo)) });
    return { estado: respuesta.status, datos: await respuesta.json() };
  };
}

const NUEVO = {
  nombre: 'Café de prueba Vilcabamba', categoria: 'CAF', descripcion: 'Café de altura cultivado en Vilcabamba.',
  imagen: 'https://example.com/vilcabamba.jpg',
  presentaciones: [
    { unidad: 'G', cantidad: 250, molienda: 'MOLIDO_MEDIA', precio: 9.5, stock: 40 },
    { unidad: 'G', cantidad: 250, molienda: 'EN_GRANO', precio: 9.9, stock: 30, nombre: 'Bolsa grano' },
  ],
};

async function probarAcceso(pedir) {
  assert.deepEqual(await pedir('GET', '/api/salud'), { estado: 200, datos: { estado: 'ok', baseDatos: 'conectada' } });
  assert.equal((await pedir('GET', '/api/admin/productos')).estado, 401);
  assert.equal((await pedir('GET', '/api/admin/productos', { token: 'token-falso' })).estado, 401);
  const cliente = await pedir('GET', '/api/admin/productos', { token: 'token-cliente' });
  assert.equal(cliente.estado, 403);
  assert.match(cliente.datos.error, /solo para administradores/);
  assert.equal((await pedir('DELETE', '/api/admin/productos/P0000001', { token: 'token-cliente' })).estado, 403);
  const registrar = console.error;
  console.error = () => {};
  assert.equal((await pedir('GET', '/api/admin/productos', { token: 'token-caido' })).estado, 503);
  console.error = registrar;
  assert.equal((await pedir('GET', '/api/otra', { token: 'token-admin' })).estado, 404);
}

async function probarListado(pedir) {
  const { estado, datos } = await pedir('GET', '/api/admin/productos', { token: 'token-admin' });
  assert.equal(estado, 200);
  const primero = datos.productos.find((p) => p.codigo === 'P0000001');
  assert.equal(primero.categoria_nombre, 'Café');
  assert.equal(primero.presentaciones[0].codigo, 'V0000101');
  assert.equal(typeof primero.presentaciones[0].precio, 'number');
  assert.deepEqual(datos.unidades.map((u) => u.codigo), ['G', 'UND']);
  assert(datos.categorias.some((c) => c.codigo === 'CAF'));
  return datos.productos.length;
}

async function probarCreacion(pedir) {
  const vacio = await pedir('POST', '/api/admin/productos', { token: 'token-admin', cuerpo: {} });
  assert.equal(vacio.estado, 400);
  assert.deepEqual(Object.keys(vacio.datos.detalles).sort(), ['categoria', 'descripcion', 'nombre', 'presentaciones']);
  const repetida = await pedir('POST', '/api/admin/productos', { token: 'token-admin', cuerpo: { ...NUEVO, presentaciones: [NUEVO.presentaciones[0], NUEVO.presentaciones[0]] } });
  assert.match(repetida.datos.detalles['presentaciones.1'], /repetida/);
  const invalida = await pedir('POST', '/api/admin/productos', { token: 'token-admin', cuerpo: { ...NUEVO, imagen: 'http://inseguro', presentaciones: [{ ...NUEVO.presentaciones[0], unidad: 'UND', stock: 1.5 }] } });
  assert.deepEqual(Object.keys(invalida.datos.detalles).sort(), ['imagen', 'presentaciones.0']);
  const creado = await pedir('POST', '/api/admin/productos', { token: 'token-admin', cuerpo: NUEVO });
  assert.equal(creado.estado, 201);
  assert.equal(creado.datos.iva, 15, 'IVA del 15 % por defecto en productos nuevos');
  assert.match(creado.datos.codigo, /^P[0-9]{7}$/);
  const numero = Number(creado.datos.codigo.slice(1));
  assert.deepEqual(creado.datos.presentaciones.map((p) => [p.codigo, p.nombre, p.stock, p.estado]), [
    ['V' + String(numero).padStart(5, '0') + '01', 'Bolsa', 40, 'A'],
    ['V' + String(numero).padStart(5, '0') + '02', 'Bolsa grano', 30, 'A'],
  ]);
  assert.equal((await pedir('POST', '/api/admin/productos', { token: 'token-admin', cuerpo: NUEVO })).estado, 409);
  return creado.datos;
}

async function probarStock(pedir, producto) {
  const variante = producto.presentaciones[0].codigo;
  const cambio = await pedir('PATCH', `/api/admin/presentaciones/${variante}`, { token: 'token-admin', cuerpo: { stock: 25, precio: 10.255 } });
  assert.deepEqual(cambio, { estado: 200, datos: { codigo: variante, producto: producto.codigo, stock: 25, precio: 10.26 } });
  assert.deepEqual((await pedir('PATCH', `/api/admin/presentaciones/${variante}`, { token: 'token-admin', cuerpo: { stock: 7 } })).datos.precio, 10.26);
  assert.equal((await pedir('PATCH', `/api/admin/presentaciones/${variante}`, { token: 'token-admin', cuerpo: { stock: -1 } })).estado, 400);
  assert.equal((await pedir('PATCH', `/api/admin/presentaciones/${variante}`, { token: 'token-admin', cuerpo: {} })).estado, 400);
  assert.equal((await pedir('PATCH', '/api/admin/presentaciones/V9999999', { token: 'token-admin', cuerpo: { stock: 1 } })).estado, 404);
  assert.equal((await pedir('PATCH', "/api/admin/presentaciones/x'or'1", { token: 'token-admin', cuerpo: { stock: 1 } })).estado, 404);
  const malformado = await pedir('PATCH', `/api/admin/presentaciones/${variante}`, { token: 'token-admin', crudo: '{stock:' });
  assert.equal(malformado.estado, 400);
}

async function probarEliminacion(pedir, db, producto, total) {
  assert.deepEqual((await pedir('DELETE', `/api/admin/productos/${producto.codigo}`, { token: 'token-admin' })).datos, { codigo: producto.codigo, modo: 'eliminado' });
  assert.equal((await db.query('select count(*)::int as n from public.presentacion where prd_codigo = $1', [producto.codigo])).rows[0].n, 0);
  const conHistorial = await pedir('DELETE', '/api/admin/productos/P0000001', { token: 'token-admin' });
  assert.deepEqual(conHistorial.datos, { codigo: 'P0000001', modo: 'desactivado' });
  const estados = (await db.query("select distinct pre_estado as e from public.presentacion where prd_codigo = 'P0000001'")).rows;
  assert.deepEqual(estados, [{ e: 'I' }]);
  assert.equal((await db.query('select count(*)::int as n from public.detalle_carrito')).rows[0].n, 0, 'se quita de los carritos');
  assert.equal((await db.query('select count(*)::int as n from public.favorito')).rows[0].n, 1, 'conserva el favorito');
  const reactivado = await pedir('PATCH', '/api/admin/productos/P0000001/estado', { token: 'token-admin', cuerpo: { activo: true } });
  assert.equal(reactivado.datos.estado, 'A');
  assert(reactivado.datos.presentaciones.every((p) => p.estado === 'A'));
  assert.equal((await pedir('PATCH', '/api/admin/productos/P0000001/estado', { token: 'token-admin', cuerpo: { activo: 'si' } })).estado, 400);
  assert.equal((await pedir('DELETE', '/api/admin/productos/P9999999', { token: 'token-admin' })).estado, 404);
  assert.equal((await pedir('GET', '/api/admin/productos', { token: 'token-admin' })).datos.productos.length, total);
}

async function probar() {
  const db = await crearBase();
  conectarPool(db);
  simularSesiones();
  const app = require('../servidor/app');
  const servidor = app.listen(0);
  const pedir = crearCliente(`http://127.0.0.1:${servidor.address().port}`);
  try {
    await probarAcceso(pedir);
    const total = await probarListado(pedir);
    const producto = await probarCreacion(pedir);
    await probarStock(pedir, producto);
    await probarEliminacion(pedir, db, producto, total);
  } finally {
    servidor.close();
    await db.close();
  }
  console.log('API Express: token de sesión y rol ADMIN, listado, alta con presentaciones, stock y precio, borrado o desactivación según historial y reactivación correctos.');
}

probar().catch((error) => { console.error(error); process.exit(1); });
