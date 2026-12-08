
// Configuración pública de la aplicación. No contiene claves administrativas.
export const configuracionSupabase = {
  url: 'https://ocprgekkwykgvghrsfrd.supabase.co',
  clave: 'sb_publishable_D4X7-HnT-UhroKxkhPp6gQ_79YkVxCp',
};

export const PAGINAS = {
  inicio: 'Café de origen y productos lojanos',
  tienda: 'Nuestra tienda',
  categoria: 'Productos de Loja',
  busqueda: 'Buscar',
  producto: 'Detalle de producto',
  carrito: 'Tu carrito',
  checkout: 'Compra segura',
  confirmacion: 'Gracias por tu compra',
  login: 'Tu cuenta',
  recuperar: 'Recuperar acceso',
  cuenta: 'Mi perfil',
  direcciones: 'Direcciones',
  pedidos: 'Mis pedidos',
  seguimiento: 'Consultar pedido',
  favoritos: 'Mis favoritos',
  nosotros: 'Nuestra historia',
  ayuda: 'Ayuda y contacto',
  incidencias: 'Mis incidencias',
  soporte: 'Panel de soporte',
  equipo: 'Equipo de soporte',
  inventario: 'Productos e inventario',
};

export const TIENDA = {
  envioGratisDesde: 35,
  costoEnvio: 3.5,
  ivaPorDefecto: 15,
  productosPorPagina: 9,
  metodoTarjeta: 'TARJDEMO',
};

export const SOPORTE = {
  categorias: ['Compras', 'Envíos', 'Pagos', 'Cuenta', 'Otro'],
  estados: ['Abierta', 'En atención', 'Esperando al usuario', 'Resuelta'],
  rolesTecnicos: ['SOPORTE', 'ADMIN'],
  funcionCorreo: 'soporte-notificaciones',
  actualizarBandejaCadaMs: 60000,
};
