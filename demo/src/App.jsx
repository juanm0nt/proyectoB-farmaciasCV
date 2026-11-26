import { useEffect, useState } from 'react';
import Inicio from './modulos/Inicio.jsx';
import MapaVivo from './modulos/MapaVivo.jsx';
import Identidad from './modulos/Identidad.jsx';
import Pasarela from './modulos/Pasarela.jsx';
import TorreControl from './modulos/TorreControl.jsx';
import Panel from './modulos/Panel.jsx';
import Alcance from './modulos/Alcance.jsx';

export const PAGINAS = [
  { id: 'inicio', num: '◆', nombre: 'La Capa de Confianza', sub: 'Visión general', comp: Inicio },
  { id: 'mapa', num: '1', nombre: 'Mapa vivo de datos', sub: 'H2 · H4', comp: MapaVivo },
  { id: 'identidad', num: '2', nombre: 'Identidad única', sub: 'H3', comp: Identidad },
  { id: 'pasarela', num: '3', nombre: 'Pasarela para terceros', sub: 'H1 · H7 · cifrado', comp: Pasarela },
  { id: 'torre', num: '4', nombre: 'Torre de control', sub: 'H5 · doble reloj', comp: TorreControl },
  { id: 'panel', num: '5', nombre: 'Panel de cumplimiento', sub: 'H1–H8 · indicadores', comp: Panel },
  { id: 'alcance', num: '✓', nombre: 'Alcance del prototipo', sub: 'Real · simulado · eliminado', comp: Alcance },
];

function leerHash() {
  const id = window.location.hash.replace('#/', '');
  return PAGINAS.some((p) => p.id === id) ? id : 'inicio';
}

export default function App() {
  const [pagina, setPagina] = useState(leerHash);

  useEffect(() => {
    const alCambiar = () => setPagina(leerHash());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const ir = (id) => {
    window.location.hash = `/${id}`;
    window.scrollTo(0, 0);
  };
  const Actual = PAGINAS.find((p) => p.id === pagina).comp;

  return (
    <div className="app">
      <aside className="lateral">
        <div className="marca">
          <div className="marca-logo" aria-hidden>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />
              <path d="M8.5 12l2.5 2.5 4.5-5" />
            </svg>
          </div>
          <div>
            <div className="marca-nombre">Capa de Confianza</div>
            <div className="marca-sub">Demo · Proyecto B</div>
          </div>
        </div>
        <nav className="nav">
          <div className="nav-titulo">Recorrido</div>
          {PAGINAS.map((p) => (
            <button key={p.id} className={pagina === p.id ? 'activo' : ''} onClick={() => ir(p.id)}>
              <span className="nav-num">{p.num}</span>
              <span className="nav-texto">
                {p.nombre}
                <small>{p.sub}</small>
              </span>
            </button>
          ))}
        </nav>
        <div className="lateral-pie">
          Caso académico «CruzVerde». Todos los datos son ficticios y no tienen relación con ninguna empresa real.
          <br />Juan Monteverde · Joan Farfan
        </div>
      </aside>
      <main className="principal">
        <Actual ir={ir} />
        <footer className="pie-demo">
          Prototipo de demostración. Las piezas marcadas «Real» ejecutan su lógica en el navegador (criptografía con Web Crypto, clasificación por reglas,
          filtros de consentimiento y k-anonimato). Las marcadas «Simulado» representan con datos ficticios lo que haría la herramienta de producción.
        </footer>
      </main>
    </div>
  );
}
