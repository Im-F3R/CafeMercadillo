const formateadorPrecio = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

export const formatearPrecio = (n) => formateadorPrecio.format(n);

export const fechaLocal = (fecha) => new Date(fecha).toLocaleDateString('es-EC');
