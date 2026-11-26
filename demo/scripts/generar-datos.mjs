// Genera los datos FICTICIOS de la demo de forma determinista (misma semilla => mismos datos).
// Uso: node scripts/generar-datos.mjs
// Ningún dato corresponde a personas reales. Los RUT son válidos solo en su dígito verificador.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SALIDA = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'datos');
mkdirSync(SALIDA, { recursive: true });

// PRNG determinista (mulberry32)
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(21719);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;

function dv(rutNum) {
  let suma = 0, mul = 2;
  for (let n = rutNum; n > 0; n = Math.floor(n / 10)) {
    suma += (n % 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const r = 11 - (suma % 11);
  return r === 11 ? '0' : r === 10 ? 'K' : String(r);
}
function rut() {
  const n = int(8_000_000, 24_999_999);
  const s = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${s}-${dv(n)}`;
}

const nombres = ['Camila','Valentina','Javiera','Catalina','Fernanda','Constanza','Francisca','Daniela','Antonia','Isidora','Paula','Carolina','Macarena','Josefa','Trinidad','Matías','Benjamín','Sebastián','Vicente','Joaquín','Tomás','Diego','Felipe','Nicolás','Cristóbal','Ignacio','Rodrigo','Andrés','Gonzalo','Patricio','Luis','Marcela','Ximena','Rosa','Héctor','Jorge','Elena','Pedro','Gloria','Raúl'];
const apellidos = ['González','Muñoz','Rojas','Díaz','Pérez','Soto','Contreras','Silva','Martínez','Sepúlveda','Morales','Rodríguez','López','Fuentes','Hernández','Torres','Araya','Flores','Espinoza','Valenzuela','Castillo','Tapia','Reyes','Gutiérrez','Castro','Pizarro','Álvarez','Vásquez','Sánchez','Fernández','Ramírez','Carrasco','Gómez','Cortés','Herrera','Núñez','Jara','Vergara','Rivera','Figueroa','Huenchullán','Millalonco','Cárcamo','Oyarzún','Barrientos'];
const comunas = [
  { comuna: 'Puerto Montt', region: 'Los Lagos' }, { comuna: 'Osorno', region: 'Los Lagos' },
  { comuna: 'Castro', region: 'Los Lagos' }, { comuna: 'Puerto Varas', region: 'Los Lagos' },
  { comuna: 'Ancud', region: 'Los Lagos' }, { comuna: 'Valdivia', region: 'Los Ríos' },
  { comuna: 'La Unión', region: 'Los Ríos' }, { comuna: 'Temuco', region: 'La Araucanía' },
  { comuna: 'Villarrica', region: 'La Araucanía' }, { comuna: 'Angol', region: 'La Araucanía' },
  { comuna: 'Coyhaique', region: 'Aysén' }, { comuna: 'Punta Arenas', region: 'Magallanes' },
  { comuna: 'Concepción', region: 'Biobío' }, { comuna: 'Los Ángeles', region: 'Biobío' },
];
const sucursales = ['Suc. Puerto Montt Centro','Suc. Osorno Plaza','Suc. Valdivia Picarte','Suc. Temuco Alemania','Suc. Castro','Suc. Punta Arenas','Suc. Concepción Barros Arana','Suc. Coyhaique'];

// Catálogo: principio activo genérico + categoría terapéutica. "sensible" = revela condición de salud.
const catalogo = [
  { producto: 'Metformina 850 mg x30', activo: 'metformina', categoria: 'Diabetes', receta: true, sensible: true, precio: 4990 },
  { producto: 'Insulina glargina 100 UI/ml', activo: 'insulina glargina', categoria: 'Diabetes', receta: true, sensible: true, precio: 28990 },
  { producto: 'Losartán 50 mg x30', activo: 'losartán', categoria: 'Hipertensión', receta: true, sensible: true, precio: 5990 },
  { producto: 'Enalapril 10 mg x20', activo: 'enalapril', categoria: 'Hipertensión', receta: true, sensible: true, precio: 3490 },
  { producto: 'Sertralina 50 mg x30', activo: 'sertralina', categoria: 'Salud mental', receta: true, sensible: true, precio: 12990 },
  { producto: 'Escitalopram 10 mg x28', activo: 'escitalopram', categoria: 'Salud mental', receta: true, sensible: true, precio: 15990 },
  { producto: 'Levotiroxina 100 mcg x30', activo: 'levotiroxina', categoria: 'Tiroides', receta: true, sensible: true, precio: 6490 },
  { producto: 'Atorvastatina 20 mg x30', activo: 'atorvastatina', categoria: 'Colesterol', receta: true, sensible: true, precio: 7990 },
  { producto: 'Salbutamol inhalador 100 mcg', activo: 'salbutamol', categoria: 'Respiratorio', receta: true, sensible: true, precio: 8990 },
  { producto: 'Anticonceptivo oral x28', activo: 'levonorgestrel/etinilestradiol', categoria: 'Salud sexual y reproductiva', receta: true, sensible: true, precio: 9990 },
  { producto: 'Paracetamol 500 mg x16', activo: 'paracetamol', categoria: 'Venta libre', receta: false, sensible: false, precio: 1490 },
  { producto: 'Protector solar FPS50', activo: '—', categoria: 'Dermocosmética', receta: false, sensible: false, precio: 14990 },
  { producto: 'Vitamina C 1 g x10', activo: 'ácido ascórbico', categoria: 'Venta libre', receta: false, sensible: false, precio: 3990 },
  { producto: 'Pañales talla G x40', activo: '—', categoria: 'Cuidado infantil', receta: false, sensible: false, precio: 12990 },
];
const diagnosticos = { 'Diabetes': 'Diabetes mellitus tipo 2 (E11)', 'Hipertensión': 'Hipertensión esencial (I10)', 'Salud mental': 'Episodio depresivo (F32)', 'Tiroides': 'Hipotiroidismo (E03)', 'Colesterol': 'Hipercolesterolemia (E78)', 'Respiratorio': 'Asma (J45)', 'Salud sexual y reproductiva': 'Anticoncepción (Z30)' };

function quitarTildes(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, ''); }

// ---------- Clientes ----------
const clientes = [];
for (let i = 1; i <= 600; i++) {
  const n = pick(nombres), a1 = pick(apellidos), a2 = pick(apellidos);
  const lugar = pick(comunas);
  const edad = int(18, 88);
  const consentimientoMarketing = rnd() < 0.55;
  // El consentimiento expreso para usar datos de salud en marketing es más escaso.
  const consentimientoSalud = consentimientoMarketing && rnd() < 0.6;
  clientes.push({
    id: `C${String(i).padStart(4, '0')}`,
    nombre: `${n} ${a1} ${a2}`,
    rut: rut(),
    edad,
    comuna: lugar.comuna,
    region: lugar.region,
    email: `${quitarTildes(n).toLowerCase()}.${quitarTildes(a1).toLowerCase()}${int(1, 99)}@correo-ficticio.cl`,
    telefono: `+56 9 ${int(4000, 9999)} ${int(1000, 9999)}`,
    canalPreferido: pick(['web', 'app', 'sucursal', 'sucursal']),
    consentimientoMarketing,
    consentimientoSalud,
    clienteDesde: 2015 + int(0, 10),
  });
}

// Algunos clientes crónicos concentran compras de una categoría (realista para fidelización).
const compras = [];
let idc = 1;
for (const c of clientes) {
  const cronica = rnd() < 0.7 ? pick(catalogo.filter((p) => p.sensible)) : null;
  const nCompras = int(1, 6);
  for (let k = 0; k < nCompras; k++) {
    const p = cronica && rnd() < 0.65 ? cronica : pick(catalogo);
    const anio = pick([2019, 2020, 2021, 2022, 2023, 2024, 2025, 2025, 2026, 2026, 2026]);
    const mes = int(1, anio === 2026 ? 10 : 12);
    const dia = int(1, 28);
    compras.push({
      id: `V${String(idc++).padStart(5, '0')}`,
      clienteId: c.id,
      fecha: `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
      producto: p.producto,
      principioActivo: p.activo,
      categoria: p.categoria,
      requiereReceta: p.receta,
      sensible: p.sensible,
      diagnosticoReceta: p.receta && diagnosticos[p.categoria] && rnd() < 0.5 ? diagnosticos[p.categoria] : null,
      canal: c.canalPreferido === 'sucursal' ? 'sucursal' : pick(['web', 'app', c.canalPreferido]),
      sucursal: pick(sucursales),
      monto: p.precio,
    });
  }
}

// ---------- Inventario de sistemas (lo que el "Mapa vivo" descubre) ----------
// muestra = registros de ejemplo sobre los que corre el clasificador real del navegador.
const muestraCliente = clientes[3];
const muestraCompra = compras.find((x) => x.clienteId === muestraCliente.id && x.sensible) || compras[0];
const sistemas = [
  {
    id: 'pos', nombre: 'POS de sucursales', tipo: 'Sistema heredado', ubicacion: 'Local · 48 sucursales', pais: 'Chile',
    dueno: 'Operaciones', registros: 2_400_000, usuariosConAcceso: 610, conservacionHoy: 'Indefinida', proveedores: ['Soporte POS (externo)'],
    zona: 'Sucursales / POS',
    muestra: { rut_cliente: muestraCliente.rut, sku: '7801234567', descripcion: muestraCompra.producto, monto: muestraCompra.monto, fecha: muestraCompra.fecha, cajero: 'caja03' },
  },
  {
    id: 'ecom', nombre: 'Base e-commerce', tipo: 'Base de datos (PostgreSQL)', ubicacion: 'Cloud · región São Paulo', pais: 'Brasil',
    dueno: 'E-commerce', registros: 860_000, usuariosConAcceso: 74, conservacionHoy: 'Indefinida', proveedores: ['Agencia de desarrollo web'],
    zona: 'E-commerce (DMZ)',
    muestra: { nombre: muestraCliente.nombre, email: muestraCliente.email, telefono: muestraCliente.telefono, direccion: `Calle Ficticia ${int(100, 999)}, ${muestraCliente.comuna}`, producto: muestraCompra.producto, receta_adjunta: 'receta_88231.pdf' },
  },
  {
    id: 'app', nombre: 'Backend app móvil', tipo: 'API + base NoSQL', ubicacion: 'Cloud · región São Paulo', pais: 'Brasil',
    dueno: 'E-commerce', registros: 310_000, usuariosConAcceso: 22, conservacionHoy: 'Indefinida', proveedores: ['Agencia de desarrollo web'],
    zona: 'E-commerce (DMZ)',
    muestra: { user_id: 'u_99812', email: muestraCliente.email, push_token: 'fcm:AAAA…', ultima_ubicacion: '-41.4689,-72.9411', favoritos: muestraCompra.producto },
  },
  {
    id: 'fidel', nombre: 'CRM de fidelización', tipo: 'SaaS', ubicacion: 'Cloud · EE.UU.', pais: 'EE.UU.',
    dueno: 'Marketing', registros: 540_000, usuariosConAcceso: 41, conservacionHoy: 'Indefinida', proveedores: ['Agencia de marketing', 'Proveedor CRM'],
    zona: 'Proveedores',
    muestra: { rut: muestraCliente.rut, nombre: muestraCliente.nombre, edad: muestraCliente.edad, puntos: 1840, categoria_frecuente: muestraCompra.categoria, principio_activo: muestraCompra.principioActivo },
  },
  {
    id: 'compras', nombre: 'Base histórica de compras', tipo: 'Data warehouse', ubicacion: 'Data center propio · Puerto Montt', pais: 'Chile',
    dueno: 'TI', registros: 9_700_000, usuariosConAcceso: 214, conservacionHoy: 'Desde 2012', proveedores: ['Agencia de marketing (réplica directa)'],
    zona: 'Enclave de datos sensibles',
    muestra: { rut_cliente: muestraCliente.rut, fecha: muestraCompra.fecha, principio_activo: muestraCompra.principioActivo, categoria_terapeutica: muestraCompra.categoria, diagnostico: diagnosticos[muestraCompra.categoria] || 'Hipertensión esencial (I10)', medico_rut: rut() },
  },
  {
    id: 'recetas', nombre: 'Repositorio de recetas escaneadas', tipo: 'Servidor de archivos', ubicacion: 'Data center propio · Puerto Montt', pais: 'Chile',
    dueno: 'Químicos farmacéuticos', registros: 1_150_000, usuariosConAcceso: 96, conservacionHoy: 'Indefinida', proveedores: [],
    zona: 'Enclave de datos sensibles',
    muestra: { archivo: 'receta_88231.pdf', paciente: muestraCliente.nombre, rut_paciente: muestraCliente.rut, diagnostico: 'Episodio depresivo (F32)', medicamento: 'sertralina 50 mg' },
  },
  {
    id: 'factura', nombre: 'Facturación electrónica', tipo: 'ERP', ubicacion: 'Data center propio · Puerto Montt', pais: 'Chile',
    dueno: 'Finanzas', registros: 3_200_000, usuariosConAcceso: 58, conservacionHoy: '6 años', proveedores: ['Proveedor ERP'],
    zona: 'Red corporativa',
    muestra: { folio: 'B-0045521', rut_receptor: muestraCliente.rut, razon_social: muestraCliente.nombre, monto_neto: 4193, iva: 797 },
  },
  {
    id: 'drive', nombre: 'Planilla compartida "segmentos_campaña"', tipo: 'Archivo en nube colaborativa', ubicacion: 'Cloud · EE.UU.', pais: 'EE.UU.',
    dueno: 'Marketing (sin dueño formal)', registros: 48_000, usuariosConAcceso: 19, conservacionHoy: 'Indefinida', proveedores: ['Agencia de marketing'],
    zona: 'Proveedores',
    muestra: { nombre: muestraCliente.nombre, telefono: muestraCliente.telefono, email: muestraCliente.email, segmento: 'Crónicos — antidepresivos', ultima_compra: muestraCompra.fecha },
  },
  {
    id: 'backup', nombre: 'Backups nocturnos', tipo: 'Almacenamiento de objetos', ubicacion: 'Cloud · región São Paulo', pais: 'Brasil',
    dueno: 'TI', registros: 0, usuariosConAcceso: 6, conservacionHoy: 'Indefinida, sin cifrar', proveedores: [],
    zona: 'Red corporativa',
    muestra: { archivo: 'dump_compras_2026-10-31.sql.gz', contiene: 'rut_cliente, principio_activo, diagnostico', cifrado: 'no' },
  },
  {
    id: 'rrhh', nombre: 'Remuneraciones y RR.HH.', tipo: 'SaaS', ubicacion: 'Cloud · Chile', pais: 'Chile',
    dueno: 'Personas', registros: 1_900, usuariosConAcceso: 9, conservacionHoy: 'Indefinida', proveedores: ['Proveedor de remuneraciones'],
    zona: 'Red corporativa',
    muestra: { rut_trabajador: rut(), nombre: `${pick(nombres)} ${pick(apellidos)}`, cargo: 'Auxiliar de farmacia', licencia_medica: 'sí (3 días)', cuenta_bancaria: '00-123-45678-9' },
  },
];

// ---------- Proveedores ----------
const proveedores = [
  { nombre: 'Agencia de marketing', servicio: 'Campañas y segmentación', accesoHoy: 'Réplica directa de la base de compras + planilla compartida', accesoCapa: 'Pasarela: solo segmentos seudonimizados y agregados', contrato: false, datosSensibles: true },
  { nombre: 'Proveedor CRM', servicio: 'Plataforma de fidelización', accesoHoy: 'Recibe RUT + categoría terapéutica', accesoCapa: 'Recibe ID seudónimo, sin categoría terapéutica', contrato: true, datosSensibles: true },
  { nombre: 'Agencia de desarrollo web', servicio: 'Mantención e-commerce y app', accesoHoy: 'VPN abierta + usuario admin compartido', accesoCapa: 'ZTNA por aplicación, cuenta nominativa con MFA', contrato: true, datosSensibles: false },
  { nombre: 'Soporte POS (externo)', servicio: 'Soporte de cajas', accesoHoy: 'Escritorio remoto permanente', accesoCapa: 'ZTNA con sesión grabada y aprobación por ticket', contrato: false, datosSensibles: false },
  { nombre: 'Proveedor ERP', servicio: 'Facturación', accesoHoy: 'VPN sitio a sitio', accesoCapa: 'ZTNA, zona corporativa únicamente', contrato: true, datosSensibles: false },
  { nombre: 'Proveedor de remuneraciones', servicio: 'Nómina', accesoHoy: 'Carga manual de planillas por correo', accesoCapa: 'Integración por API con cifrado', contrato: true, datosSensibles: true },
];

const resumen = {
  generado: 'determinista (semilla 21719)',
  clientes: clientes.length,
  compras: compras.length,
  comprasSensibles: compras.filter((c) => c.sensible).length,
  conConsentimientoMarketing: clientes.filter((c) => c.consentimientoMarketing).length,
  conConsentimientoSalud: clientes.filter((c) => c.consentimientoSalud).length,
};

const escribir = (nombre, datos) => writeFileSync(join(SALIDA, nombre), JSON.stringify(datos, null, 2));
escribir('clientes.json', clientes);
escribir('compras.json', compras);
escribir('sistemas.json', sistemas);
escribir('proveedores.json', proveedores);
escribir('resumen.json', resumen);
console.log('Datos ficticios generados en', SALIDA, resumen);
