// Pruebas unitarias del IVA (15 %) sobre la lógica del carrito, sin interfaz ni base de datos.
// Ejecutar: node --test tests/iva-unitarias.test.mjs
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { estado } from '../src/modelos/estado.js';
import { ivaEnCentavos, conIvaEnCentavos, sinIvaEnCentavos } from '../src/modelos/importes.js';
import { subtotalCarrito, ivaCarrito, costoEnvio, totalCarrito, etiquetaIva } from '../src/modelos/carrito.js';

const producto = (id, price, iva = 15) => ({ id, price, iva });

beforeEach(() => {
  estado.products = [];
  estado.cart = [];
});

test('IVA-01: IVA del 15 % de $8,70 es $1,31', () => {
  assert.equal(ivaEnCentavos(870, 15), 131);
});

test('IVA-02: precio con IVA y regreso al precio sin IVA', () => {
  assert.equal(conIvaEnCentavos(1000, 15), 1150);
  assert.equal(sinIvaEnCentavos(1150, 15), 1000);
});

test('IVA-03: carrito de tres productos calcula subtotal, IVA, envío y total', () => {
  estado.products = [producto(1, 3.91), producto(2, 3.48), producto(3, 3.04)];
  estado.cart = [{ id: 1, qty: 1 }, { id: 2, qty: 1 }, { id: 3, qty: 2 }];
  assert.equal(subtotalCarrito().toFixed(2), '13.47');
  assert.equal(ivaCarrito(), 2.02);
  assert.equal(costoEnvio(), 3.5);
  assert.equal(totalCarrito(), 18.99);
  assert.equal(etiquetaIva(), 'IVA (15 %)');
});

test('IVA-04: envío gratuito cuando el total con IVA llega a $35', () => {
  estado.products = [producto(1, 30.44)];
  estado.cart = [{ id: 1, qty: 1 }];
  assert.equal(ivaCarrito(), 4.57);
  assert.equal(costoEnvio(), 0);
});

test('IVA-05: con $34,99 con IVA todavía se cobra envío', () => {
  estado.products = [producto(1, 30.43)];
  estado.cart = [{ id: 1, qty: 1 }];
  assert.equal(ivaCarrito(), 4.56);
  assert.equal(costoEnvio(), 3.5);
});

test('IVA-06: producto sin IVA y carrito vacío no generan impuesto', () => {
  estado.products = [producto(1, 10, 0)];
  estado.cart = [{ id: 1, qty: 2 }];
  assert.equal(ivaCarrito(), 0);
  estado.cart = [];
  assert.equal(ivaCarrito(), 0);
  assert.equal(totalCarrito(), 0);
});
