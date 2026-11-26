import { useEffect, useMemo, useRef, useState } from 'react';
import { Encabezado, Conmutador, Aviso, fmt } from '../componentes/ui.jsx';
import clientes from '../datos/clientes.json';
import compras from '../datos/compras.json';

const FIN = 16 * 24; // horas simuladas
const DETECCION = '14-03-2028 02:17'; // escenario futuro: ambas leyes vigentes

const afectados = clientes.filter((c) => c.canalPreferido !== 'sucursal').length;
const comprasSaludOnline = compras.filter((v) => v.sensible && v.canal !== 'sucursal').length;

export function fmtT(h) {
  if (h < 0) return '—';
  const d = Math.floor(h / 24), hh = Math.floor(h % 24), mm = Math.floor((h * 60) % 60);
  if (d > 0) return `${d} d ${hh} h`;
  return hh > 0 ? `${hh} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

// Momento (horas desde la detección) en que se cumple cada hito, con y sin la capa.
function plan(escenario, oiv) {
  const capa = escenario === 'capa';
  return {
    anci: [
      { id: 'alerta', nombre: 'Alerta temprana', plazo: 3, envio: capa ? 1.5 : 9, plantilla: 'anci1' },
      { id: 'segundo', nombre: 'Segundo informe', plazo: oiv ? 24 : 72, envio: capa ? (oiv ? 18 : 40) : (oiv ? 50 : 110), plantilla: 'anci2' },
      ...(oiv ? [{ id: 'plan', nombre: 'Plan de acción (OIV)', plazo: 7 * 24, envio: capa ? 5 * 24 : 9 * 24 }] : []),
      { id: 'final', nombre: 'Informe final', plazo: 15 * 24 + 3, envio: capa ? 13 * 24 : null, nota: '15 días desde la alerta temprana' },
    ],
    agencia: [
      { id: 'eval', nombre: 'Evaluación de riesgo a titulares', plazo: 3, envio: capa ? 0.75 : 30, meta: true },
      { id: 'notif', nombre: 'Notificación a la Agencia', plazo: 72, envio: capa ? 48 : 12 * 24, meta: true, plantilla: 'agencia' },
      { id: 'titulares', nombre: 'Aviso a clientes afectados', plazo: 72, envio: capa ? 60 : null, meta: true, plantilla: 'titulares' },
    ],
  };
}

function eventos(escenario) {
  const capa = escenario === 'capa';
  const base = [
    { t: 0, txt: 'EDR: cifrado masivo de archivos en srv-web-02 (e-commerce)', tono: 'peligro' },
    { t: 0.03, txt: 'SIEM: consultas anómalas a la base e-commerce desde srv-web-02', tono: 'peligro' },
  ];
  if (capa) return [...base,
    { t: 0.1, txt: 'Torre de control: incidente P1 declarado. Arrancan los dos relojes.', tono: 'alerta' },
    { t: 0.3, txt: 'Contención: zona e-commerce (DMZ) aislada. El enclave de datos sensibles no es alcanzable desde la DMZ.', tono: 'ok' },
    { t: 0.5, txt: 'Identidad: credenciales de administración rotadas; cuentas genéricas bloqueadas.', tono: 'ok' },
    { t: 0.75, txt: `DPO: ~${fmt(afectados)} clientes con datos de contacto expuestos; ${fmt(comprasSaludOnline)} compras con receta aparecen tokenizadas (ilegibles).`, tono: 'alerta' },
    { t: 1.5, txt: 'CISO: alerta temprana enviada a la ANCI con plantilla preaprobada.', tono: 'ok' },
    { t: 6, txt: 'Backups inmutables verificados; restauración del e-commerce iniciada.', tono: 'ok' },
    { t: 30, txt: 'E-commerce restablecido desde respaldo limpio.', tono: 'ok' },
  ];
  return [...base,
    { t: 2, txt: 'Mesa de ayuda recibe reclamos: la web no carga. Nadie declara incidente.', tono: 'alerta' },
    { t: 6, txt: 'TI descubre el ransomware. No hay protocolo: se discute a quién avisar.', tono: 'peligro' },
    { t: 9, txt: 'Alerta temprana enviada a la ANCI: fuera de plazo.', tono: 'peligro' },
    { t: 30, txt: 'Se descubre que la base de compras (red plana) también fue copiada: datos de salud legibles.', tono: 'peligro' },
    { t: 72, txt: 'Backups cifrados por el atacante. Restauración incierta.', tono: 'peligro' },
  ];
}

function estadoHito(h, t) {
  if (h.envio !== null && t >= h.envio) return h.envio <= h.plazo ? 'a-tiempo' : 'atrasado';
  if (t > h.plazo) return 'atrasado';
  return t > 0 ? 'en-curso' : 'pendiente';
}
const ETQ = { 'a-tiempo': 'Enviado a tiempo', atrasado: 'Fuera de plazo', 'en-curso': 'Corriendo', pendiente: 'Pendiente' };

export default function TorreControl() {
  const [escenario, setEscenario] = useState('capa');
  const [calif, setCalif] = useState('esencial');
  const [t, setT] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [vel, setVel] = useState(6); // horas simuladas por segundo
  const [plantilla, setPlantilla] = useState('anci1');
  const ref = useRef();

  const p = useMemo(() => plan(escenario, calif === 'oiv'), [escenario, calif]);
  const evs = useMemo(() => eventos(escenario), [escenario]);

  useEffect(() => {
    if (!corriendo) return;
    let ultimo = performance.now();
    const tick = (ahora) => {
      const dt = (ahora - ultimo) / 1000; ultimo = ahora;
      // Primeras horas más lentas para que se vea la alerta temprana.
      setT((x) => {
        const v = x < 4 ? Math.min(vel, 1.2) : vel;
        const n = x + dt * v;
        if (n >= FIN) { setCorriendo(false); return FIN; }
        return n;
      });
      ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [corriendo, vel]);

  const reiniciar = () => { setCorriendo(false); setT(0); };
  const cambiar = (fn) => (v) => { fn(v); reiniciar(); };

  const todos = [...p.anci, ...p.agencia];
  const atrasados = todos.filter((h) => estadoHito(h, t) === 'atrasado').length;
  const marcas = [3, calif === 'oiv' ? 24 : 72, 7 * 24, 15 * 24];

  return (
    <div className="pila">
      <Encabezado
        kicker="Módulo 4 · Torre de control + protocolo de doble reloj"
        titulo="Si hay un ataque: dos leyes, dos relojes, un solo protocolo"
        bajada="Simulacro de ransomware en el e-commerce. Un mismo incidente activa la Ley 21.663 (ANCI) y la Ley 21.719 (Agencia de Protección de Datos). Ambos relojes parten en la detección."
        simulado="incidente, SIEM/EDR y envíos"
        real="cálculo de plazos y plantillas prellenadas"
        hallazgos={['H5', 'H6']}
        leyes={['21.663 art. 9 · DS 295/2024', '21.719 · reporte de vulneraciones']}
      />

      <div className="tarjeta">
        <div className="fila entre">
          <div className="fila">
            <Conmutador valor={escenario} onCambio={cambiar(setEscenario)} opciones={[
              { valor: 'sin', etiqueta: 'Sin protocolo (hoy)', tono: 'malo' },
              { valor: 'capa', etiqueta: 'Con la Capa de Confianza', tono: 'bueno' },
            ]} />
            <Conmutador valor={calif} onCambio={cambiar(setCalif)} opciones={[
              { valor: 'esencial', etiqueta: 'Servicio esencial' },
              { valor: 'oiv', etiqueta: 'OIV' },
            ]} />
          </div>
          <div className="fila">
            <label className="campo" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>Velocidad
              <select value={vel} onChange={(e) => setVel(+e.target.value)} style={{ minWidth: 0 }}>
                <option value={2}>2 h/s</option><option value={6}>6 h/s</option><option value={24}>1 día/s</option>
              </select>
            </label>
            {t === 0 || t >= FIN
              ? <button className="btn peligro" onClick={() => { setT(0); setCorriendo(true); }}>▶ Simular ransomware</button>
              : <button className="btn" onClick={() => setCorriendo((c) => !c)}>{corriendo ? '❚❚ Pausa' : '▶ Continuar'}</button>}
            <button className="btn" onClick={reiniciar}>Reiniciar</button>
          </div>
        </div>
        <div className="fila entre mt">
          <div>
            <span className="sub">Detección: {DETECCION} · Tiempo transcurrido</span>
            <div className="cifra" style={{ fontFamily: 'var(--mono)', fontSize: 34 }}>T + {fmtT(t)}</div>
          </div>
          {t > 0 && (
            <span className={`estado ${atrasados ? 'atrasado' : 'a-tiempo'}`} style={{ fontSize: 14, padding: '6px 12px' }}>
              {atrasados ? `${atrasados} obligación(es) fuera de plazo` : 'Todas las obligaciones al día'}
            </span>
          )}
        </div>
        <div className="linea-tiempo">
          <div className="lt-barra" />
          <div className="lt-progreso" style={{ width: `${(t / FIN) * 100}%`, background: escenario === 'capa' ? 'var(--marca)' : 'var(--peligro)' }} />
          {marcas.map((m, i) => (
            <div key={m} className="lt-marca" style={{ left: `${Math.max(2, (m / FIN) * 100)}%` }}>
              {['3 h', calif === 'oiv' ? '24 h' : '72 h', '7 d', '15 d'][i]}
            </div>
          ))}
        </div>
      </div>

      <div className="rejilla r2">
        <Reloj titulo="Reloj 1 · ANCI / CSIRT Nacional" ley="Ley 21.663 · DS 295/2024" hitos={p.anci} t={t} onPlantilla={setPlantilla} />
        <Reloj titulo="Reloj 2 · Agencia de Protección de Datos" ley="Ley 21.719 · «sin dilaciones indebidas»" hitos={p.agencia} t={t} onPlantilla={setPlantilla} />
      </div>

      <div className="rejilla r2">
        <div className="tarjeta">
          <h3>Eventos de la torre de control</h3>
          <div className="mt" style={{ maxHeight: 320, overflow: 'auto' }}>
            {evs.filter((e) => e.t <= t).length === 0 && <p className="sub">Presiona «Simular ransomware».</p>}
            {evs.filter((e) => e.t <= t).reverse().map((e) => (
              <div key={e.txt} className="hito" style={{ gridTemplateColumns: '118px 1fr' }}>
                <span className="hito-plazo" style={{ fontSize: 12 }}>T+{fmtT(e.t) === '0 min' ? '0' : fmtT(e.t)}</span>
                <span style={{ color: e.tono === 'peligro' ? 'var(--peligro)' : e.tono === 'ok' ? 'var(--ok)' : 'var(--alerta)' }}>{e.txt}</span>
              </div>
            ))}
          </div>
        </div>
        <Plantillas actual={plantilla} onCambio={setPlantilla} calif={calif} />
      </div>

      {escenario === 'sin' && t >= FIN && (
        <Aviso tono="peligro" titulo="Resultado sin protocolo">
          Reportes fuera de plazo ante la ANCI y la Agencia, clientes sin aviso y datos de salud legibles. Las infracciones de la Ley 21.663 pueden
          llegar a 10.000 UTM (graves) o 20.000 UTM (gravísimas), y a 20.000 / 40.000 UTM si la empresa es OIV (art. 40).
        </Aviso>
      )}
      {escenario === 'capa' && t >= FIN && (
        <Aviso tono="ok" titulo="Resultado con la Capa de Confianza">
          Todos los reportes a tiempo, el daño contenido en la zona e-commerce y los datos de salud ilegibles para el atacante.
        </Aviso>
      )}
      <p className="sub">Roles: líder de incidente (CISO) · DPO (riesgo a titulares) · Legal (comunicaciones regulatorias) · Comunicaciones (clientes y prensa).
        Plazos ANCI según DS 295/2024; para la Agencia de Datos la ley no fija horas, así que el plan usa una meta interna de 72 h.</p>
    </div>
  );
}

function Reloj({ titulo, ley, hitos, t, onPlantilla }) {
  return (
    <div className="reloj">
      <div className="reloj-cabeza"><h3>{titulo}</h3><span className="sub" style={{ fontSize: 12 }}>{ley}</span></div>
      {hitos.map((h) => {
        const e = estadoHito(h, t);
        const restante = h.plazo - t;
        return (
          <div className="hito" key={h.id}>
            <span className="hito-plazo">{h.plazo >= 48 ? `${Math.round(h.plazo / 24)} d` : `${h.plazo} h`}{h.meta ? '*' : ''}</span>
            <span>
              <b style={{ fontWeight: 600 }}>{h.nombre}</b>
              <div style={{ fontSize: 12, color: 'var(--apagado)' }}>
                {e === 'a-tiempo' || (e === 'atrasado' && h.envio !== null && t >= h.envio) ? `Enviado en T+${fmtT(h.envio)}` : e === 'en-curso' ? `Quedan ${fmtT(restante)}` : e === 'atrasado' ? 'No enviado' : (h.nota || '')}
                {h.plantilla && <> · <a href="#!" onClick={(ev) => { ev.preventDefault(); onPlantilla(h.plantilla); }}>ver plantilla</a></>}
              </div>
            </span>
            <span className={`estado ${e}`}>{ETQ[e]}</span>
          </div>
        );
      })}
      {hitos.some((h) => h.meta) && <p className="sub" style={{ fontSize: 12, marginTop: 6 }}>* Meta interna del plan.</p>}
    </div>
  );
}

function Plantillas({ actual, onCambio, calif }) {
  const [copiado, setCopiado] = useState(false);
  const textos = {
    anci1: `ALERTA TEMPRANA — Ley 21.663, art. 9 / DS 295/2024
Destino: CSIRT Nacional (portal.anci.gob.cl)

Institución: [Razón social] · RUT [xx.xxx.xxx-x]
Calificación: ${calif === 'oiv' ? 'Operador de Importancia Vital' : 'Prestador de servicio esencial'}
Delegado de ciberseguridad: [Nombre CISO] · [correo] · [teléfono]
Fecha/hora de detección: ${DETECCION} (hora de Chile)
Tipo (taxonomía ANCI): Código malicioso — ransomware
Descripción inicial: cifrado masivo de archivos en servidor web del
  e-commerce (srv-web-02) y consultas anómalas a su base de datos.
Activos afectados: plataforma e-commerce y app móvil (zona DMZ).
Efecto en el servicio: venta online interrumpida; sucursales operan.
Medidas inmediatas: aislamiento de la zona e-commerce, rotación de
  credenciales de administración, bloqueo de cuentas genéricas.
¿Datos personales comprometidos?: en evaluación (DPO notificado).`,
    anci2: `SEGUNDO INFORME — Ley 21.663 / DS 295/2024
Plazo: ${calif === 'oiv' ? '24 h (OIV)' : '72 h (servicio esencial)'}

Referencia alerta temprana: [N° de ticket ANCI]
Evaluación de gravedad: Alta — servicio online interrumpido ~30 h.
Impacto: ~${fmt(afectados)} clientes con datos de contacto expuestos.
  Datos de salud: tokenizados con AES-256-GCM, sin evidencia de acceso
  a llaves (KMS).
Indicadores de compromiso (IoC): [hashes, IP, dominios]
Vector probable: credencial de proveedor reutilizada (en análisis).
Contención y recuperación: restauración desde backup inmutable;
  servicio restablecido en T+30 h.`,
    agencia: `NOTIFICACIÓN DE VULNERACIÓN DE SEGURIDAD — Ley 21.719
Destino: Agencia de Protección de Datos Personales

Responsable: [Razón social] · Delegado de datos (DPO): [Nombre]
Fecha de detección: ${DETECCION}
Naturaleza: acceso no autorizado y cifrado por ransomware.
Categorías de titulares: clientes del canal online (~${fmt(afectados)}).
Categorías de datos: identificación y contacto. Datos de salud
  (${fmt(comprasSaludOnline)} compras con receta) almacenados como tokens:
  ilegibles sin la llave.
Consecuencias probables: phishing dirigido a los clientes.
Medidas adoptadas: contención, restauración, rotación de llaves,
  aviso a titulares, monitoreo reforzado.
Contacto: [correo DPO]`,
    titulares: `ASUNTO: Información importante sobre la seguridad de tus datos

Hola [Nombre]:

El ${DETECCION.slice(0, 10)} detectamos un ataque informático a nuestra
tienda online. Tus datos de contacto (nombre, correo y teléfono)
podrían haber sido expuestos. La información sobre tus compras de
medicamentos estaba cifrada y no pudo ser leída.

Qué hicimos: aislamos el sistema, lo restauramos y avisamos a las
autoridades.
Qué te recomendamos: desconfía de correos o llamadas que pidan
claves o pagos a nuestro nombre. Nunca te pediremos tu clave.

Puedes ejercer tus derechos de acceso, rectificación o supresión en
[portal de privacidad] o escribir a [correo DPO].`,
  };
  const nombres = { anci1: 'Alerta ANCI', anci2: 'Segundo informe', agencia: 'Agencia de Datos', titulares: 'Aviso a clientes' };
  const copiar = async () => { await navigator.clipboard?.writeText(textos[actual]); setCopiado(true); setTimeout(() => setCopiado(false), 1500); };
  return (
    <div className="tarjeta">
      <div className="fila entre">
        <h3>Plantillas preaprobadas</h3>
        <button className="btn chico" onClick={copiar}>{copiado ? '✓ Copiado' : 'Copiar'}</button>
      </div>
      <div className="conmutador mt" style={{ flexWrap: 'wrap' }}>
        {Object.keys(textos).map((k) => <button key={k} className={actual === k ? 'activo' : ''} onClick={() => onCambio(k)}>{nombres[k]}</button>)}
      </div>
      <div className="plantilla mt">{textos[actual]}</div>
    </div>
  );
}
