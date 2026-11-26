import { useEffect, useRef, useState } from 'react';
import { Siren, ShieldCheck, Check, X, Hourglass, RotateCcw, Mail, TriangleAlert, Play } from 'lucide-react';
import { Escena, Conclusion, fmt } from '../componentes/ui.jsx';
import clientes from '../datos/clientes.json';

const FIN = 16 * 24; // horas simuladas
const afectados = clientes.filter((c) => c.canalPreferido !== 'sucursal').length;

export function fmtT(h) {
  const d = Math.floor(h / 24), hh = Math.floor(h % 24), mm = Math.floor((h * 60) % 60);
  if (d > 0) return `${d} ${d === 1 ? 'día' : 'días'} ${hh} h`;
  return hh > 0 ? `${hh} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

// Las mismas 6 obligaciones para ambos carriles; cambia el momento en que se cumplen.
const OBLIGACIONES = [
  { nombre: 'Alerta a la autoridad de ciberseguridad (ANCI)', plazo: 3, sin: 9, con: 1.5 },
  { nombre: 'Revisar a qué clientes afecta', plazo: 3, sin: 30, con: 0.75 },
  { nombre: 'Informe de seguimiento a la ANCI', plazo: 72, sin: 110, con: 40 },
  { nombre: 'Aviso a la autoridad de datos personales', plazo: 72, sin: 12 * 24, con: 48 },
  { nombre: 'Aviso a los clientes afectados', plazo: 72, sin: null, con: 60 },
  { nombre: 'Informe final a la ANCI', plazo: 15 * 24 + 3, sin: null, con: 13 * 24 },
];
const PLAZO_TXT = (h) => (h >= 48 ? `${Math.round(h / 24)} días` : `${h} horas`);

const NOTICIAS = {
  sin: [
    { t: 0, txt: 'Atacan la tienda online. Nadie lo detecta.' },
    { t: 2, txt: 'Los clientes reclaman: la web no carga.' },
    { t: 6, txt: 'Sistemas descubre el ataque. No hay plan: nadie sabe a quién avisar.' },
    { t: 9, txt: 'Se avisa a la autoridad… 6 horas tarde.' },
    { t: 30, txt: 'Se descubre que también se llevaron los datos de salud.' },
    { t: 72, txt: 'Las copias de seguridad también estaban dañadas.' },
  ],
  con: [
    { t: 0.05, txt: 'Alarma automática: ataque detectado en la tienda online.' },
    { t: 0.3, txt: 'La tienda online se aísla. Las sucursales siguen atendiendo.' },
    { t: 0.75, txt: 'Los datos de salud estaban cifrados: el atacante no puede leerlos.' },
    { t: 1.5, txt: 'Aviso a la autoridad enviado con un formato ya preparado.' },
    { t: 30, txt: 'Tienda online funcionando de nuevo desde una copia segura.' },
  ],
};

function estado(ob, carril, t) {
  const envio = ob[carril];
  if (envio !== null && t >= envio) return envio <= ob.plazo ? 'ok' : 'mal';
  if (t > ob.plazo) return 'mal';
  return t > 0 ? 'corre' : 'espera';
}

const MENSAJE = `Hola Camila:

Detectamos un ataque informático a nuestra tienda online. Tu nombre, correo y teléfono podrían haber sido expuestos. La información sobre tus medicamentos estaba cifrada y no pudo ser leída.

Ya aislamos el sistema, lo restauramos de forma segura y avisamos a las autoridades.

Te recomendamos desconfiar de correos o llamadas que pidan claves o pagos a nuestro nombre.

Farmacia · Delegado de protección de datos`;

export default function TorreControl() {
  const [t, setT] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [verMensaje, setVerMensaje] = useState(false);
  const ref = useRef();

  useEffect(() => {
    if (!corriendo) return;
    let ultimo = performance.now();
    const tick = (ahora) => {
      const dt = (ahora - ultimo) / 1000; ultimo = ahora;
      setT((x) => {
        const v = x < 4 ? 1.1 : x < 80 ? 14 : 36; // lento al inicio, rápido después
        const n = x + dt * v;
        if (n >= FIN) { setCorriendo(false); return FIN; }
        return n;
      });
      ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [corriendo]);

  const iniciar = () => { setT(0); setVerMensaje(false); setCorriendo(true); };
  const terminado = t >= FIN;

  return (
    <Escena
      paso="Paso 4 de 5 · Un ataque"
      pregunta="¿Qué pasa si hackean la tienda online?"
      bajada="La ley obliga a avisar a las autoridades en pocas horas. Comparamos, al mismo tiempo, una farmacia sin preparación con una que tiene la Capa de Confianza."
    >
      <div className="tarjeta fila entre" style={{ alignItems: 'center' }}>
        <div className="reloj-grande" style={{ textAlign: 'left' }}>
          <div className="sub">Tiempo desde el ataque</div>
          <div className="tiempo">{t === 0 ? '0 min' : fmtT(t)}</div>
        </div>
        <div className="fila">
          {t === 0 || terminado
            ? <button className="btn peligro grande" onClick={iniciar}>{terminado ? <><RotateCcw size={20} /> Repetir</> : <><Siren size={20} /> Simular un ataque</>}</button>
            : <button className="btn grande" onClick={() => setCorriendo((c) => !c)}>{corriendo ? 'Pausa' : <><Play size={18} /> Continuar</>}</button>}
        </div>
      </div>

      <div className="carriles">
        {[
          { id: 'sin', titulo: 'Sin preparación', icono: TriangleAlert },
          { id: 'con', titulo: 'Con la Capa de Confianza', icono: ShieldCheck },
        ].map((c) => {
          const tarde = OBLIGACIONES.filter((o) => estado(o, c.id, t) === 'mal').length;
          const noticias = NOTICIAS[c.id].filter((n) => t > 0 && n.t <= t).slice(-3).reverse();
          return (
            <div key={c.id} className={`carril ${c.id}`} id={`carril-${c.id}`}>
              <div className="carril-titulo"><span className="icono-caja"><c.icono size={22} /></span>{c.titulo}</div>
              <div className="noticias">
                {t === 0 && <p className="sub">Presiona «Simular un ataque» para empezar.</p>}
                {noticias.map((n) => (
                  <div key={n.txt} className={`noticia ${c.id === 'sin' ? 'mala' : 'buena'}`}>
                    <span className="cuando">{n.t < 0.1 ? '0 min' : fmtT(n.t)}</span><span>{n.txt}</span>
                  </div>
                ))}
              </div>
              <div>
                {OBLIGACIONES.map((o) => {
                  const e = estado(o, c.id, t);
                  return (
                    <div className="obligacion" key={o.nombre}>
                      <span className={`estado-ico ${e}`}>{e === 'ok' ? <Check size={16} /> : e === 'mal' ? <X size={16} /> : <Hourglass size={14} />}</span>
                      <span>{o.nombre}<br /><span className="plazo">Plazo: {PLAZO_TXT(o.plazo)}</span></span>
                      <span className={`estado-txt ${e}`}>{e === 'ok' ? 'A tiempo' : e === 'mal' ? 'Tarde' : e === 'corre' ? 'En curso' : ''}</span>
                    </div>
                  );
                })}
              </div>
              {terminado && (c.id === 'sin'
                ? <div className="resultado-carril mal"><X size={22} /> {tarde} avisos tarde · datos de salud expuestos</div>
                : <div className="resultado-carril ok"><Check size={22} /> 6 de 6 a tiempo · datos de salud ilegibles</div>)}
            </div>
          );
        })}
      </div>

      {terminado && (
        <>
          <Conclusion>
            <b>La diferencia no es tener suerte, es estar preparado.</b> Con la Capa de Confianza el ataque se detecta en minutos, se contiene sin cerrar las sucursales y cada aviso sale a tiempo con un formato ya aprobado.
          </Conclusion>
          <div className="tarjeta">
            <div className="fila entre">
              <div className="fila"><span className="icono-caja"><Mail size={22} /></span><div><b style={{ fontSize: 18 }}>El aviso que recibirían los ~{fmt(afectados)} clientes afectados</b><div className="sub">Redactado de antemano, en lenguaje simple.</div></div></div>
              <button className="btn chico" onClick={() => setVerMensaje((v) => !v)}>{verMensaje ? 'Ocultar' : 'Ver el mensaje'}</button>
            </div>
            {verMensaje && <div className="mensaje" style={{ marginTop: 16 }}>{MENSAJE}</div>}
          </div>
        </>
      )}
    </Escena>
  );
}
