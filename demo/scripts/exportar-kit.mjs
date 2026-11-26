// Exporta al kit los artefactos que la demo genera: RAT y matriz de roles.
// Uso (desde demo/): node scripts/exportar-kit.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clasificarRegistro, conservacionPolitica } from '../src/lib/clasificador.js';
import { ROLES, CATEGORIAS_DATO, ETIQUETA_NIVEL } from '../src/lib/roles.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = join(raiz, '..', 'kit');
mkdirSync(kit, { recursive: true });
const sistemas = JSON.parse(readFileSync(join(raiz, 'src', 'datos', 'sistemas.json'), 'utf8'));
const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;

const finalidad = {
  pos: 'Venta presencial y dispensación', ecom: 'Venta online y despacho', app: 'Venta por app y notificaciones',
  fidel: 'Programa de fidelización', compras: 'Historial de compras y análisis', recetas: 'Respaldo de dispensación con receta',
  factura: 'Emisión de documentos tributarios', drive: 'Segmentación de campañas (a eliminar)', backup: 'Continuidad operacional',
  rrhh: 'Gestión de personas y remuneraciones',
};
const base = {
  pos: 'Contrato; obligación legal (dispensación)', ecom: 'Contrato', app: 'Contrato; consentimiento (notificaciones)',
  fidel: 'Consentimiento (marketing); consentimiento expreso para usar datos de salud', compras: 'Contrato; obligación legal (dispensación)',
  recetas: 'Obligación legal (dispensación con receta)', factura: 'Obligación legal (tributaria)', drive: 'Sin base válida: eliminar y reemplazar por pasarela',
  backup: 'Interés legítimo (continuidad) / deber de seguridad', rrhh: 'Contrato de trabajo; obligación legal',
};

const enc = ['id', 'sistema', 'finalidad', 'base_de_licitud', 'nivel_maximo', 'campos_sensibles', 'campos_personales', 'ubicacion', 'pais', 'transferencia_internacional', 'dueno', 'usuarios_con_acceso', 'terceros', 'zona', 'conservacion_actual', 'conservacion_politica'];
const filas = sistemas.map((s) => {
  const c = clasificarRegistro(s.muestra);
  return [
    s.id, s.nombre, finalidad[s.id], base[s.id], c.nivel,
    c.campos.filter((x) => x.nivel === 'Sensible-Salud').map((x) => x.campo).join(' | ') || '—',
    c.campos.filter((x) => x.nivel === 'Personal').map((x) => x.campo).join(' | ') || '—',
    s.ubicacion, s.pais, s.pais !== 'Chile' ? 'Sí: requiere cláusulas tipo o país adecuado' : 'No',
    s.dueno, s.usuariosConAcceso, s.proveedores.join(' | ') || '—', s.zona, s.conservacionHoy, conservacionPolitica(s, c.nivel),
  ].map(esc).join(',');
});
writeFileSync(join(kit, 'rat.csv'), '﻿' + [enc.join(','), ...filas].join('\n') + '\n');

const encIam = ['rol', 'mfa', ...CATEGORIAS_DATO.map((c) => c.nombre), 'nota'];
const filasIam = ROLES.map((r) => [r.nombre, r.mfa ? 'Obligatorio' : 'No', ...CATEGORIAS_DATO.map((c) => ETIQUETA_NIVEL[r.permisos[c.id]]), r.nota].map(esc).join(','));
writeFileSync(join(kit, 'matriz-iam.csv'), '﻿' + [encIam.join(','), ...filasIam].join('\n') + '\n');
console.log('Exportados kit/rat.csv y kit/matriz-iam.csv');
