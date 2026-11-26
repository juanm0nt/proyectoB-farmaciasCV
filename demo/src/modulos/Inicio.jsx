import { ShieldCheck, UsersRound, UserRound, Megaphone, Store, Cloud, Database, Smartphone, Search, Eye, Siren, CalendarCheck, ArrowRight } from 'lucide-react';

const TARJETAS = [
  { id: 'datos', icono: Search, pregunta: '¿Sabes dónde están los datos de tus clientes?' },
  { id: 'accesos', icono: Eye, pregunta: '¿Quién puede ver la ficha de un cliente?' },
  { id: 'marketing', icono: Megaphone, pregunta: '¿Qué recibe la agencia de marketing?' },
  { id: 'ataque', icono: Siren, pregunta: '¿Qué pasa si hackean la tienda online?' },
  { id: 'plan', icono: CalendarCheck, pregunta: '¿Cómo y en cuánto tiempo se resuelve?' },
];

export default function Inicio({ ir }) {
  return (
    <div className="escena">
      <section className="heroe">
        <div>
          <div className="kicker">Programa de protección de datos para farmacias</div>
          <h1 style={{ marginTop: 12 }}>Tus clientes te confían sus datos de salud.</h1>
          <p>
            Te mostramos en 5 pasos cómo protegerlos con la <b>Capa de Confianza</b>: una protección que se pone
            alrededor de los sistemas que ya tienes, sin cambiarlos ni detener la farmacia.
          </p>
          <div className="fila" style={{ marginTop: 28 }}>
            <button className="btn primario grande" onClick={() => ir('datos')}>Empezar el recorrido <ArrowRight size={20} /></button>
            <span className="sub">Toma unos 5 minutos</span>
          </div>
        </div>

        <div className="esquema" aria-label="Esquema de la Capa de Confianza">
          <div className="esquema-fila">
            <div className="nodo"><UsersRound size={26} /> Clientes</div>
            <div className="nodo"><UserRound size={26} /> Empleados</div>
            <div className="nodo"><Megaphone size={26} /> Empresas externas</div>
          </div>
          <div className="flujo"><span /><span /><span /></div>
          <div className="escudo"><ShieldCheck size={30} /> Capa de Confianza</div>
          <div className="flujo"><span /><span /><span /><span /></div>
          <div className="esquema-fila cuatro">
            <div className="nodo gris"><Store size={22} /> Cajas</div>
            <div className="nodo gris"><Smartphone size={22} /> Web y app</div>
            <div className="nodo gris"><Database size={22} /> Bases de datos</div>
            <div className="nodo gris"><Cloud size={22} /> Nube</div>
          </div>
          <p className="sub" style={{ textAlign: 'center' }}>Todo acceso a los datos pasa por la capa. Los sistemas se quedan como están.</p>
        </div>
      </section>

      <div className="rejilla r5">
        {TARJETAS.map((t, i) => (
          <button key={t.id} className="tarjeta-paso" onClick={() => ir(t.id)}>
            <span className="icono-caja"><t.icono size={22} /></span>
            <span className="num">Paso {i + 1}</span>
            <b>{t.pregunta}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
