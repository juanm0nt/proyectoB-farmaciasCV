import { Aviso, Cifra, fmt } from '../componentes/ui.jsx';
import resumen from '../datos/resumen.json';

const MODULOS = [
  { id: 'identidad', nombre: 'Identidad única', desc: 'Un login con doble factor y roles por función' },
  { id: 'pasarela', nombre: 'Pasarela para terceros', desc: 'Proveedores sin acceso directo a las bases' },
  { id: 'mapa', nombre: 'Zonas de red', desc: 'Datos de salud en un enclave aislado', ancla: 'mapa' },
  { id: 'mapa', nombre: 'Mapa vivo de datos', desc: 'Inventario y clasificación automática' },
  { id: 'pasarela', nombre: 'Cifrado y tokenización', desc: 'Datos de salud ilegibles si se filtran' },
  { id: 'torre', nombre: 'Torre de control', desc: 'Monitoreo 24/7 y protocolo de doble reloj' },
];

export default function Inicio({ ir }) {
  return (
    <div className="pila">
      <header className="encabezado">
        <div>
          <div className="kicker">Proyecto B · Programa de cumplimiento de datos personales y ciberseguridad</div>
          <h1>Proteger los datos de salud sin rehacer los sistemas de la farmacia</h1>
          <p className="bajada">
            La auditoría concluyó que la farmacia «no sabe lo que tiene». La Capa de Confianza se superpone a la infraestructura
            existente: todo acceso a datos pasa por ella y ningún sistema se migra ni se reescribe.
          </p>
        </div>
      </header>

      <div className="rejilla r4">
        <Cifra valor="8" etiqueta="brechas detectadas por la auditoría (H1–H8)" tono="peligro" />
        <Cifra valor="6" etiqueta="módulos de la Capa de Confianza" tono="marca" />
        <Cifra valor={fmt(resumen.clientes)} etiqueta="clientes ficticios en la demo" />
        <Cifra valor={fmt(resumen.compras)} etiqueta="compras ficticias, la mayoría con receta" />
      </div>

      <div className="tarjeta">
        <div className="fila entre" style={{ marginBottom: 12 }}>
          <h3>Arquitectura: una capa delgada alrededor de lo que ya existe</h3>
          <span className="sub">Haz clic en un módulo para verlo funcionando</span>
        </div>
        <div className="capa-diagrama">
          <div className="capa-actores">
            <div className="actor">Clientes · web, app, sucursal</div>
            <div className="actor">Empleados</div>
            <div className="actor">Proveedores y marketing</div>
          </div>
          <div className="flecha">▼ todo acceso pasa por la capa ▼</div>
          <div className="capa-caja">
            <div className="capa-titulo">Capa de Confianza</div>
            <div className="modulos-capa">
              {MODULOS.map((m) => (
                <button key={m.nombre} className="modulo-btn" onClick={() => ir(m.id)}>
                  <b>{m.nombre}</b>
                  <span>{m.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flecha">▼ se conservan tal como están ▼</div>
          <div className="capa-sistemas">
            <div className="sistema-chip">Sistemas heredados (POS, ERP)</div>
            <div className="sistema-chip">Servicios cloud</div>
            <div className="sistema-chip">Bases de clientes y compras</div>
            <div className="sistema-chip">Apps y facturación</div>
          </div>
        </div>
      </div>

      <div className="rejilla r2">
        <Aviso tono="alerta" titulo="Ley 21.719 · Protección de Datos Personales">
          Postergada por la Ley 21.855 (D.O. 23-nov-2026): entra en vigencia el <b>15 de octubre de 2027</b>. El plan de 11 meses
          termina antes de esa fecha. La postergación corre el calendario, no reduce las exigencias.
        </Aviso>
        <Aviso tono="peligro" titulo="Ley 21.663 · Marco de Ciberseguridad">
          <b>Vigente.</b> Ante un incidente significativo: alerta temprana a la ANCI en 3 horas (DS 295/2024). El riesgo de un
          ataque no se posterga.
        </Aviso>
      </div>

      <div className="tarjeta">
        <h3>Cómo leer esta demo</h3>
        <p className="sub" style={{ marginTop: 6 }}>
          Cada pantalla indica qué hallazgo de la auditoría resuelve y si su lógica es <b>real</b> (se ejecuta de verdad en el navegador)
          o <b>simulada</b> (representa con datos ficticios lo que haría la herramienta de producción). El recorrido sugerido es 1 → 5.
        </p>
        <div className="fila mt">
          <button className="btn primario" onClick={() => ir('mapa')}>Comenzar el recorrido →</button>
          <button className="btn" onClick={() => ir('pasarela')}>Ir directo a la pasarela (H1)</button>
          <button className="btn" onClick={() => ir('torre')}>Simular un ataque</button>
        </div>
      </div>
    </div>
  );
}
