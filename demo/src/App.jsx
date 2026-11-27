import { useEffect, useState } from 'react';
import { ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';
import Inicio from './modulos/Inicio.jsx';
import MapaVivo from './modulos/MapaVivo.jsx';
import Identidad from './modulos/Identidad.jsx';
import Pasarela from './modulos/Pasarela.jsx';
import TorreControl from './modulos/TorreControl.jsx';
import Panel from './modulos/Panel.jsx';

export const PASOS = [
  { id: 'datos', corto: 'Tus datos', comp: MapaVivo },
  { id: 'accesos', corto: 'Quién ve qué', comp: Identidad },
  { id: 'marketing', corto: 'Marketing', comp: Pasarela },
  { id: 'ataque', corto: 'Un ataque', comp: TorreControl },
  { id: 'plan', corto: 'El plan', comp: Panel },
];

function leerHash() {
  const id = window.location.hash.replace('#/', '');
  return PASOS.some((p) => p.id === id) ? id : 'inicio';
}

export default function App() {
  const [actual, setActual] = useState(leerHash);
  const [vistos, setVistos] = useState(() => new Set());

  useEffect(() => {
    const alCambiar = () => setActual(leerHash());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);
  useEffect(() => { setVistos((v) => new Set(v).add(actual)); }, [actual]);

  const ir = (id) => { window.location.hash = `/${id}`; window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const indice = PASOS.findIndex((p) => p.id === actual);
  const Pantalla = indice === -1 ? Inicio : PASOS[indice].comp;

  return (
    <>
      <header className="barra">
        <div className="barra-dentro">
          <button className="logo" onClick={() => ir('inicio')}>
            <span className="logo-icono"><ShieldCheck size={20} /></span>
            Capa de Confianza
          </button>
          <nav className="pasos" aria-label="Pasos del recorrido">
            {PASOS.map((p, i) => (
              <button key={p.id} className={`paso-tab ${actual === p.id ? 'activo' : vistos.has(p.id) ? 'visto' : ''}`} onClick={() => ir(p.id)}>
                <span className="bolita">{i + 1}</span><span className="texto">{p.corto}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="contenido">
        <Pantalla key={actual} ir={ir} />
        {indice !== -1 && (
          <div className="nav-inferior">
            <button className="btn" onClick={() => ir(indice === 0 ? 'inicio' : PASOS[indice - 1].id)}>
              <ArrowLeft size={18} /> {indice === 0 ? 'Inicio' : PASOS[indice - 1].corto}
            </button>
            {indice < PASOS.length - 1
              ? <button className="btn primario" onClick={() => ir(PASOS[indice + 1].id)}>Siguiente: {PASOS[indice + 1].corto} <ArrowRight size={18} /></button>
              : <button className="btn primario" onClick={() => ir('inicio')}>Volver al inicio <ArrowRight size={18} /></button>}
          </div>
        )}
      </main>
      <footer className="pie">Demostración con datos ficticios · Caso académico «CruzVerde» · Juan Monteverde (Líder de Proyecto y Asesor Técnico) · Joan Farfan (Asesor Financiero)</footer>
    </>
  );
}
