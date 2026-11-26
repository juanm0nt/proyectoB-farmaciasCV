import { useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { Escena, Conclusion } from '../componentes/ui.jsx';

const curva = (pts) => (m) => {
  if (m <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [m0, v0] = pts[i - 1], [m1, v1] = pts[i];
    if (m <= m1) return v0 + ((v1 - v0) * (m - m0)) / (m1 - m0);
  }
  return pts[pts.length - 1][1];
};

const INDICADORES = [
  { nombre: 'Datos de salud protegidos', f: curva([[0, 0], [2, 20], [5, 100]]), fmt: (v) => `${Math.round(v)} %`, pct: (v) => v },
  { nombre: 'Empleados con doble verificación', f: curva([[0, 0], [1, 15], [4, 100]]), fmt: (v) => `${Math.round(v)} %`, pct: (v) => v },
  { nombre: 'Empresas externas con acceso directo', f: curva([[0, 6], [1, 5], [3, 0]]), fmt: (v) => `${Math.round(v)} de 6`, pct: (v) => ((6 - v) / 6) * 100 },
  { nombre: 'Avisos a tiempo en simulacros', f: (m) => (m >= 4 ? 100 : 0), fmt: (v) => `${Math.round(v)} %`, pct: (v) => v },
];

const PROBLEMAS = [
  { txt: 'Una agencia externa ve qué medicamentos compra cada cliente', contiene: 1, cierra: 3 },
  { txt: 'No se sabe qué datos hay ni dónde están', contiene: 1, cierra: 3 },
  { txt: 'No se sabe qué empleados ven qué datos', contiene: 1, cierra: 4 },
  { txt: 'Los datos se guardan para siempre', contiene: 2, cierra: 6 },
  { txt: 'No hay un plan si ocurre un ataque', contiene: 1, cierra: 4 },
  { txt: 'Sistemas desconectados y sin vigilancia', contiene: 5, cierra: 11 },
  { txt: 'Empresas externas conectadas sin control', contiene: 1, cierra: 5 },
  { txt: 'Los clientes no tienen dónde pedir sus datos', contiene: 1, cierra: 4 },
];

const FASES = [
  { nombre: 'Contener', meses: [1, 1], texto: 'Cortar el acceso de la agencia, activar la doble verificación y aprobar el plan ante ataques.' },
  { nombre: 'Proteger', meses: [2, 5], texto: 'Cifrar los datos de salud, poner la capa entre las empresas externas y los datos, y vigilar 24/7.' },
  { nombre: 'Demostrar', meses: [6, 11], texto: 'Ordenar la red, hacer simulacros y pasar una auditoría externa sin problemas graves.' },
];

function Anillo({ pct, valor, nombre }) {
  const r = 46, c = 2 * Math.PI * r;
  const ok = pct >= 99.5;
  return (
    <div className="tarjeta anillo">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#ebe9e2" strokeWidth="12" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={ok ? 'var(--marca)' : 'var(--ambar)'} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0.001, pct) / 100)} transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset .5s ease, stroke .3s' }} />
      </svg>
      <div className="anillo-valor" style={{ color: ok ? 'var(--marca)' : 'var(--tinta)' }}>{valor}</div>
      <div className="sub" style={{ fontSize: 15 }}>{nombre}</div>
    </div>
  );
}

export default function Panel() {
  const [mes, setMes] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);

  useEffect(() => {
    if (!reproduciendo) return;
    const t = setInterval(() => setMes((m) => Math.min(11, m + 1)), 800);
    return () => clearInterval(t);
  }, [reproduciendo]);

  useEffect(() => { if (mes >= 11) setReproduciendo(false); }, [mes]);

  const resueltos = PROBLEMAS.filter((p) => mes >= p.cierra).length;
  const faseActual = FASES.findIndex((f) => mes >= f.meses[0] && mes <= f.meses[1]);

  return (
    <Escena
      paso="Paso 5 de 5 · El plan"
      pregunta="¿Cómo y en cuánto tiempo se resuelve?"
      bajada="Un plan de 11 meses en tres etapas. Presiona «Ver el plan avanzar» y mira cómo se resuelven los 8 problemas que encontró la auditoría."
    >
      <div className="tarjeta">
        <div className="deslizador">
          <button className="btn primario" onClick={() => { if (mes >= 11) setMes(0); setReproduciendo((r) => !r); }}>
            {reproduciendo ? <><Pause size={18} /> Pausa</> : <><Play size={18} /> Ver el plan avanzar</>}
          </button>
          <span className="mes-grande">{mes === 0 ? 'Hoy' : `Mes ${mes}`}</span>
          <input type="range" min={0} max={11} value={mes} onChange={(e) => { setReproduciendo(false); setMes(+e.target.value); }} aria-label="Mes del plan" />
          <span style={{ fontWeight: 800, fontSize: 22, color: resueltos === 8 ? 'var(--marca)' : 'var(--tinta)', whiteSpace: 'nowrap' }}>{resueltos} de 8 resueltos</span>
        </div>
        <div className="fases" style={{ marginTop: 18 }}>
          {FASES.map((f, i) => (
            <div key={f.nombre} className={`fase ${i === faseActual ? 'actual' : mes > f.meses[1] ? 'pasada' : ''}`}>
              <b>{i + 1}. {f.nombre}</b>
              <span className="sub">{f.meses[0] === f.meses[1] ? `Mes ${f.meses[0]}` : `Meses ${f.meses[0]} a ${f.meses[1]}`}</span>
              <p style={{ fontSize: 15, marginTop: 6, color: 'var(--tinta-2)' }}>{f.texto}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rejilla r4">
        {INDICADORES.map((ind) => {
          const v = ind.f(mes);
          return <Anillo key={ind.nombre} pct={ind.pct(v)} valor={ind.fmt(v)} nombre={ind.nombre} />;
        })}
      </div>

      <div>
        <h3 style={{ fontSize: 20, marginBottom: 12 }}>Los 8 problemas de la auditoría</h3>
        <div className="semaforo">
          {PROBLEMAS.map((p) => {
            const est = mes >= p.cierra ? 'verde' : mes >= p.contiene ? 'ambar' : 'rojo';
            return (
              <div key={p.txt} className={`problema-item ${est === 'verde' ? 'resuelto' : ''}`}>
                <span className={`luz ${est}`} />
                <span>{p.txt}</span>
                <span className={`estado-txt ${est === 'verde' ? 'ok' : est === 'ambar' ? 'corre' : 'mal'}`}>{est === 'verde' ? 'Resuelto' : est === 'ambar' ? 'Controlado' : 'Abierto'}</span>
              </div>
            );
          })}
        </div>
      </div>

      {resueltos === 8 && (
        <Conclusion>
          <b>Mes 11: los 8 problemas resueltos,</b> antes de que la nueva ley de datos personales entre en vigencia en octubre de 2027, y sin haber cambiado ningún sistema de la farmacia.
        </Conclusion>
      )}
    </Escena>
  );
}
