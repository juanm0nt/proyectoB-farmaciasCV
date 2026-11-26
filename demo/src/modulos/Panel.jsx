import { useState } from 'react';
import { Encabezado, Aviso } from '../componentes/ui.jsx';

// Interpolación lineal entre hitos [mes, valor]
const curva = (pts) => (m) => {
  if (m <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [m0, v0] = pts[i - 1], [m1, v1] = pts[i];
    if (m <= m1) return v0 + ((v1 - v0) * (m - m0)) / (m1 - m0);
  }
  return pts[pts.length - 1][1];
};

const KPIS = [
  { nombre: 'Sistemas con datos personales en el RAT', meta: 100, unidad: '%', f: curva([[0, 0], [1, 60], [3, 100]]) },
  { nombre: 'Datos de salud tokenizados o cifrados', meta: 100, unidad: '%', f: curva([[0, 0], [2, 20], [5, 100]]) },
  { nombre: 'Usuarios con SSO + MFA', meta: 100, unidad: '%', f: curva([[0, 0], [1, 15], [4, 100]]) },
  { nombre: 'Proveedores con acceso directo a bases', meta: 0, unidad: '', inv: true, max: 6, f: curva([[0, 6], [1, 5], [3, 0]]) },
  { nombre: 'Solicitudes ARCOP respondidas en 30 días', meta: 98, unidad: '%', f: curva([[0, 0], [1, 70], [4, 98], [11, 99]]) },
  { nombre: 'Alerta temprana en 3 h en simulacros', meta: 100, unidad: '%', f: curva([[0, 0], [3.9, 0], [4, 100]]) },
  { nombre: 'Revisiones de acceso trimestrales', meta: 4, unidad: ' de 4', max: 4, f: (m) => Math.min(4, Math.floor((m + 1) / 3)) },
  { nombre: 'Pruebas de restauración exitosas', meta: 2, unidad: ' al año', max: 2, f: (m) => (m >= 10 ? 2 : m >= 5 ? 1 : 0) },
  { nombre: 'Personal capacitado en su rol', meta: 95, unidad: '%', f: curva([[0, 0], [2, 10], [6, 95], [11, 97]]) },
];

const HALLAZGOS = [
  { id: 'H1', txt: 'Marketing con acceso casi irrestricto a compras de medicamentos', prioridad: 'Crítica', control: 'Pasarela para terceros + consentimiento expreso', modulo: 'Pasarela', indicador: '0 proveedores con acceso directo', cierre: 3, contencion: 1 },
  { id: 'H2', txt: 'Sin inventario de datos ni de su ubicación', prioridad: 'Crítica', control: 'Mapa vivo de datos + RAT', modulo: 'Mapa vivo', indicador: '100 % de sistemas en el RAT', cierre: 3, contencion: 1 },
  { id: 'H3', txt: 'No se sabe qué empleados acceden a qué datos', prioridad: 'Alta', control: 'SSO + MFA, roles, PAM, revisión trimestral', modulo: 'Identidad', indicador: '100 % SSO + MFA; 4 de 4 revisiones', cierre: 4, contencion: 1 },
  { id: 'H4', txt: 'Sin plazos de conservación', prioridad: 'Alta', control: 'Tabla de conservación + supresión automática', modulo: 'Mapa vivo', indicador: 'Sistemas con plazo aplicado', cierre: 6, contencion: 2 },
  { id: 'H5', txt: 'Sin protocolo de incidentes con plazos', prioridad: 'Alta', control: 'Protocolo de doble reloj + SIEM/EDR 24/7', modulo: 'Torre de control', indicador: 'Alerta en 3 h en el 100 % de simulacros', cierre: 4, contencion: 1 },
  { id: 'H6', txt: 'Infraestructura fragmentada, sin visión de riesgos', prioridad: 'Media-alta', control: 'Segmentación en 5 zonas + SGSI (ISO 27001)', modulo: 'Zonas + Torre', indicador: 'Auditoría sin hallazgos críticos', cierre: 11, contencion: 5 },
  { id: 'H7', txt: 'Proveedores conectados sin gobierno', prioridad: 'Media-alta', control: 'Contratos de mandato, ZTNA, pasarela', modulo: 'Pasarela', indicador: '100 % proveedores con contrato', cierre: 5, contencion: 1 },
  { id: 'H8', txt: 'Sin canal para derechos ARCOP', prioridad: 'Media', control: 'Portal de autoservicio con verificación de identidad', modulo: 'Gobierno', indicador: '≥ 98 % respondidas en 30 días', cierre: 4, contencion: 1 },
];

const MATRIZ = [
  ['Consentimiento expreso para datos de salud', '21.719 art. 16', 'Gestor de consentimientos + pasarela'],
  ['Base de licitud por tratamiento', '21.719 arts. 12–13', 'RAT generado por el mapa vivo'],
  ['Seguridad proporcional al riesgo', '21.719 · 21.663 art. 7', 'Cifrado, tokenización, SSO + MFA, zonas'],
  ['Reporte de incidentes', '21.663 art. 9 · 21.719', 'Protocolo de doble reloj + plantillas'],
  ['Derechos ARCOP en 30 días', '21.719 arts. 4 y 11', 'Portal de autoservicio con plazo controlado'],
  ['Encargados y transferencias', '21.719 arts. 27–28', 'Contratos de mandato + pasarela'],
  ['Gestión de riesgos / SGSI', '21.663 arts. 7–8', 'SGSI ISO 27001 + matriz de riesgos viva'],
];

const FASES = [
  { nombre: 'Contener', meses: [0, 1], meta: 'Acceso de marketing cortado, MFA en cuentas críticas, protocolo aprobado' },
  { nombre: 'Proteger', meses: [2, 5], meta: '0 accesos directos a datos de salud' },
  { nombre: 'Demostrar', meses: [6, 11], meta: 'Auditoría externa sin hallazgos críticos' },
];

function estadoH(h, m) {
  if (m >= h.cierre) return ['a-tiempo', 'Cerrado'];
  if (m >= h.contencion) return ['en-curso', 'Contenido'];
  return ['atrasado', 'Abierto'];
}

export default function Panel() {
  const [mes, setMes] = useState(0);
  const fase = FASES.find((f) => mes >= f.meses[0] && mes <= f.meses[1]) || FASES[0];
  const cerrados = HALLAZGOS.filter((h) => mes >= h.cierre).length;

  return (
    <div className="pila">
      <Encabezado
        kicker="Módulo 5 · Panel de cumplimiento para el Directorio"
        titulo="De la ley a la práctica, medido mes a mes"
        bajada="Cada hallazgo de la auditoría tiene un control y un indicador. Mueve el control deslizante para ver cómo avanza el plan de 11 meses (plazos referenciales)."
        simulado="avance del plan en el tiempo"
        hallazgos={['H1–H8']}
        leyes={['Ley 21.719', 'Ley 21.663']}
      />

      <div className="tarjeta">
        <div className="fila entre">
          <div>
            <span className="sub">Mes del plan</span>
            <div className="cifra">{mes === 0 ? 'Hoy (auditoría)' : `Mes ${mes}`} <span style={{ fontSize: 16, color: 'var(--marca)', fontWeight: 600 }}>· Fase {FASES.indexOf(fase) + 1}: {fase.nombre}</span></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className={`cifra ${cerrados === 8 ? 'ok' : ''}`}>{cerrados} / 8</div>
            <div className="cifra-etq">hallazgos cerrados</div>
          </div>
        </div>
        <input className="mt" type="range" min={0} max={11} step={1} value={mes} onChange={(e) => setMes(+e.target.value)} aria-label="Mes del plan" />
        <div className="rejilla r3 mt">
          {FASES.map((f, i) => (
            <div key={f.nombre} style={{ borderTop: `4px solid ${f === fase ? 'var(--marca)' : mes > f.meses[1] ? '#9cc9c3' : 'var(--linea)'}`, paddingTop: 8 }}>
              <b>Fase {i + 1} · {f.nombre}</b> <span className="sub">({f.meses[0] === 0 ? 'mes 1' : `meses ${f.meses[0]}–${f.meses[1]}`})</span>
              <p className="sub" style={{ fontSize: 13 }}>{f.meta}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rejilla r3">
        {KPIS.map((k) => {
          const v = k.f(mes);
          const max = k.max || 100;
          const cumple = k.inv ? v <= k.meta : v >= k.meta;
          const pct = k.inv ? ((max - v) / max) * 100 : (v / max) * 100;
          const mostrar = k.unidad === '%' ? `${Math.round(v)} %` : `${Math.round(v)}${k.unidad}`;
          return (
            <div className="tarjeta" key={k.nombre}>
              <div className="fila entre"><span className="sub" style={{ fontSize: 13 }}>{k.nombre}</span>{cumple && <span className="estado a-tiempo">Meta</span>}</div>
              <div className={`cifra ${cumple ? 'ok' : ''}`} style={{ fontSize: 26, marginTop: 4 }}>{mostrar}</div>
              <div className="cifra-etq">Meta: {k.inv ? k.meta : k.unidad === '%' ? (k.meta === 100 ? '100 %' : `≥ ${k.meta} %`) : `${k.meta}${k.unidad}`}</div>
              <div className={`barra-kpi ${cumple ? '' : 'mala'}`}><div style={{ width: `${Math.max(2, pct)}%` }} /></div>
            </div>
          );
        })}
      </div>

      <div className="tarjeta">
        <h3>Trazabilidad: hallazgo → control → indicador</h3>
        <div className="tabla-envoltura mt">
          <table>
            <thead><tr><th>#</th><th>Hallazgo de la auditoría</th><th>Prioridad</th><th>Control</th><th>Módulo</th><th>Indicador</th><th>Estado</th></tr></thead>
            <tbody>
              {HALLAZGOS.map((h) => {
                const [cls, etq] = estadoH(h, mes);
                return (
                  <tr key={h.id}>
                    <td><b>{h.id}</b></td><td>{h.txt}</td><td>{h.prioridad}</td><td>{h.control}</td><td>{h.modulo}</td>
                    <td style={{ fontSize: 12.5 }}>{h.indicador}</td><td><span className={`estado ${cls}`}>{etq}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tarjeta">
        <h3>Matriz ley → control (resumen)</h3>
        <p className="sub">La versión completa, con evidencias, está en <code>docs/03-matriz-ley-control.md</code>.</p>
        <div className="tabla-envoltura mt">
          <table>
            <thead><tr><th>La ley pide</th><th>Norma</th><th>Lo que hacemos</th></tr></thead>
            <tbody>{MATRIZ.map(([a, b, c]) => <tr key={a}><td>{a}</td><td style={{ whiteSpace: 'nowrap' }}>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      </div>

      <Aviso tono="info" titulo="Calendario legal">
        Ley 21.663: vigente. Ley 21.719: entra en vigencia el 15 de octubre de 2027 (Ley 21.855). Si el plan empieza en diciembre de 2026,
        el mes 11 termina antes de esa fecha.
      </Aviso>
    </div>
  );
}
