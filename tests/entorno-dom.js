// Crea un navegador simulado (JSDOM) antes de cargar React y la aplicación.
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';

const pagina = new JSDOM('<!doctype html><html lang="es"><body><div id="root"></div></body></html>', {
  url: 'https://mercadillo.example/index.html', pretendToBeVisual: true,
});
const ventana = pagina.window;
ventana.scrollTo = () => {};
ventana.HTMLElement.prototype.scrollIntoView = () => {};
ventana.matchMedia = () => ({ matches: true });
Object.defineProperty(ventana, 'crypto', { value: webcrypto });

for (const clave of ['window', 'document', 'navigator', 'sessionStorage', 'localStorage', 'HTMLElement', 'Node', 'Event', 'FormData']) {
  Object.defineProperty(globalThis, clave, { value: ventana[clave] ?? ventana, configurable: true, writable: true });
}
globalThis.window = ventana;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export { ventana };
