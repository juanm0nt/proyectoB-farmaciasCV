// Matriz de roles y permisos (IAM). Es la misma matriz publicada en kit/matriz-iam.csv.
// Niveles: completo | enmascarado | token | agregado | ninguno

export const CATEGORIAS_DATO = [
  { id: 'ident', nombre: 'Identificación', ejemplo: 'Nombre, RUT' },
  { id: 'contacto', nombre: 'Contacto', ejemplo: 'Correo, teléfono, dirección' },
  { id: 'comprasGen', nombre: 'Compras generales', ejemplo: 'Productos de venta libre' },
  { id: 'comprasSalud', nombre: 'Compras con receta', ejemplo: 'Principio activo, categoría terapéutica' },
  { id: 'recetas', nombre: 'Recetas y diagnósticos', ejemplo: 'Receta escaneada, CIE-10' },
  { id: 'factura', nombre: 'Facturación', ejemplo: 'Boletas y facturas' },
];

export const ROLES = [
  { id: 'qf', nombre: 'Químico farmacéutico', mfa: true, permisos: { ident: 'completo', contacto: 'enmascarado', comprasGen: 'completo', comprasSalud: 'completo', recetas: 'completo', factura: 'ninguno' }, nota: 'Necesita la receta para dispensar. Puede destokenizar.' },
  { id: 'cajero', nombre: 'Cajero / auxiliar', mfa: true, permisos: { ident: 'enmascarado', contacto: 'ninguno', comprasGen: 'completo', comprasSalud: 'enmascarado', recetas: 'ninguno', factura: 'completo' }, nota: 'Cobra y emite boleta. No ve diagnósticos.' },
  { id: 'ecom', nombre: 'Analista e-commerce', mfa: true, permisos: { ident: 'enmascarado', contacto: 'completo', comprasGen: 'completo', comprasSalud: 'token', recetas: 'ninguno', factura: 'enmascarado' }, nota: 'Gestiona despachos; los fármacos aparecen tokenizados.' },
  { id: 'mkt', nombre: 'Marketing interno', mfa: true, permisos: { ident: 'ninguno', contacto: 'ninguno', comprasGen: 'agregado', comprasSalud: 'agregado', recetas: 'ninguno', factura: 'ninguno' }, nota: 'Solo segmentos agregados vía pasarela.' },
  { id: 'prov', nombre: 'Proveedor de marketing', mfa: true, permisos: { ident: 'ninguno', contacto: 'ninguno', comprasGen: 'agregado', comprasSalud: 'agregado', recetas: 'ninguno', factura: 'ninguno' }, nota: 'Sin cuenta en las bases. Solo API de la pasarela.' },
  { id: 'ti', nombre: 'Administrador TI', mfa: true, permisos: { ident: 'token', contacto: 'token', comprasGen: 'token', comprasSalud: 'token', recetas: 'token', factura: 'token' }, nota: 'Administra la infraestructura sin leer contenido (PAM + sesión grabada).' },
  { id: 'dpo', nombre: 'Delegado de datos (DPO)', mfa: true, permisos: { ident: 'completo', contacto: 'completo', comprasGen: 'completo', comprasSalud: 'enmascarado', recetas: 'ninguno', factura: 'ninguno' }, nota: 'Responde derechos ARCOP; acceso justificado y registrado.' },
];

// "Hoy", según la auditoría: casi todos ven todo.
export const PERMISOS_HOY = {
  qf: 'completo', cajero: 'completo', ecom: 'completo', mkt: 'completo', prov: 'completo', ti: 'completo', dpo: 'ninguno',
};

export const ETIQUETA_NIVEL = {
  completo: 'Completo', enmascarado: 'Enmascarado', token: 'Tokenizado', agregado: 'Solo agregado', ninguno: 'Sin acceso',
};

export function enmascarar(valor, tipo) {
  const s = String(valor);
  if (tipo === 'rut') return s.replace(/^[\d.]+/, (m) => '••.•••.' + m.slice(-3));
  if (tipo === 'email') return s.replace(/^(.).*(@.*)$/, '$1•••••$2');
  if (tipo === 'telefono') return s.slice(0, 7) + '•••• ' + s.slice(-2);
  if (tipo === 'nombre') return s.split(' ').map((p) => p[0] + '•••').join(' ');
  if (tipo === 'categoria') return 'Medicamento con receta';
  return '•••••';
}
