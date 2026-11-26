import { useMemo, useState } from 'react';
import { UserRound, ShieldCheck, Filter, Eraser, Hash, UsersRound, Send, Megaphone, Check, Loader } from 'lucide-react';
import { Escena, Conclusion, Contador, fmt } from '../componentes/ui.jsx';
import clientes from '../datos/clientes.json';
import compras from '../datos/compras.json';
import { seudonimizar, registrar } from '../lib/cripto.js';

const K = 5;
const CATEGORIAS = ['Salud mental', 'Diabetes', 'Hipertensión', 'Colesterol'];
const porId = Object.fromEntries(clientes.map((c) => [c.id, c]));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const rangoEdad = (e) => (e < 35 ? '18 a 34 años' : e < 50 ? '35 a 49 años' : e < 65 ? '50 a 64 años' : '65 años o más');

function personasDe(categoria) {
  const m = new Map();
  for (const v of compras) {
    if (v.categoria !== categoria) continue;
    const c = porId[v.clienteId];
    if (!m.has(c.id)) m.set(c.id, { cliente: c, producto: v.producto, compras: 0 });
    m.get(c.id).compras += 1;
  }
  return [...m.values()];
}

const ETAPAS = [
  { icono: Filter, titulo: '¿El cliente dio permiso?', texto: 'Solo pasan quienes aceptaron recibir ofertas relacionadas con su salud.' },
  { icono: Eraser, titulo: 'Se borran nombre, RUT y teléfono', texto: 'Quedan solo la edad aproximada y la región.' },
  { icono: Hash, titulo: 'Cada persona pasa a ser un código', texto: 'Un código anónimo distinto en cada campaña.' },
  { icono: UsersRound, titulo: 'Los grupos muy pequeños se ocultan', texto: `Nadie puede ser reconocido: cada grupo tiene ${K} personas o más.` },
];

export default function Pasarela() {
  const [categoria, setCategoria] = useState('Salud mental');
  const [etapa, setEtapa] = useState(-1);
  const [res, setRes] = useState(null);
  const personas = useMemo(() => personasDe(categoria), [categoria]);
  const sinPermiso = personas.filter((p) => !p.cliente.consentimientoSalud).length;
  const corriendo = etapa >= 0 && etapa < ETAPAS.length;

  const cambiar = (c) => { setCategoria(c); setEtapa(-1); setRes(null); };

  async function enviar() {
    setRes(null);
    const campana = `campana-${Date.now()}`;
    setEtapa(0); await espera(900);
    const conPermiso = personas.filter((p) => p.cliente.consentimientoSalud);
    const r = { total: personas.length, conPermiso: conPermiso.length };
    setRes({ ...r }); setEtapa(1); await espera(900);
    const anon = conPermiso.map((p) => ({ id: p.cliente.id, rango: rangoEdad(p.cliente.edad), region: p.cliente.region }));
    setEtapa(2); await espera(500);
    for (const a of anon) a.codigo = await seudonimizar(a.id, campana);
    r.ejemplo = anon[0]?.codigo; setRes({ ...r }); await espera(500);
    setEtapa(3); await espera(900);
    // Grupos por edad y región; un grupo pequeño se junta en «Zona sur»; si aun así es pequeño, se oculta.
    const agrupar = (arr, f) => arr.reduce((acc, x) => ((acc[f(x)] ||= []).push(x), acc), {});
    const grupos = [];
    const resto = [];
    Object.values(agrupar(anon, (x) => `${x.rango}|${x.region}`)).forEach((g) => (g.length >= K ? grupos.push({ rango: g[0].rango, region: g[0].region, n: g.length }) : resto.push(...g)));
    Object.values(agrupar(resto, (x) => x.rango)).forEach((g) => { if (g.length >= K) grupos.push({ rango: g[0].rango, region: 'Zona sur', n: g.length }); });
    r.grupos = grupos.sort((a, b) => b.n - a.n);
    r.entregados = grupos.reduce((s, g) => s + g.n, 0);
    await registrar({ actor: 'agencia', accion: 'entrega_grupos', campana, personas: r.entregados });
    setEtapa(4); setRes({ ...r });
  }

  return (
    <Escena
      paso="Paso 3 de 5 · Marketing"
      pregunta="¿Qué recibe la agencia de marketing?"
      bajada="Hoy una agencia externa ve qué medicamentos compra cada cliente. Con la Capa de Confianza, la agencia sigue haciendo campañas, pero sin saber quién es quién."
    >
      <div className="fila">
        <span className="sub" style={{ fontWeight: 600 }}>La agencia quiere una campaña para clientes con tratamiento de:</span>
        <div className="chips">{CATEGORIAS.map((c) => <button key={c} className={`chip ${categoria === c ? 'activo' : ''}`} onClick={() => cambiar(c)} disabled={corriendo}>{c}</button>)}</div>
      </div>

      <div className="rejilla r2" style={{ alignItems: 'start' }}>
        <div className="tarjeta lado">
          <div className="lado-cabeza">
            <span className="icono-caja" style={{ background: 'var(--rojo-suave)', color: 'var(--rojo)' }}><Megaphone size={22} /></span>
            <div><b style={{ fontSize: 19 }}>Hoy: lo que ve la agencia</b><div className="sub">Acceso directo a la base de compras</div></div>
          </div>
          <div className="alerta-caja" style={{ padding: '14px 18px' }}>
            <div><b style={{ fontSize: 22 }}>{fmt(personas.length)} personas</b> con nombre, teléfono y medicamento.<br />{fmt(sinPermiso)} de ellas nunca dieron permiso.</div>
          </div>
          {personas.slice(0, 6).map((p) => (
            <div className="persona" key={p.cliente.id}>
              <span className="mini-avatar"><UserRound size={20} /></span>
              <span><b>{p.cliente.nombre}</b><br /><span className="sub">{p.cliente.telefono}</span> · <span className="med">{p.producto}</span></span>
              {p.cliente.consentimientoSalud ? <span className="conpermiso">Con permiso</span> : <span className="sinpermiso">Sin permiso</span>}
            </div>
          ))}
          <p className="sub" style={{ textAlign: 'center' }}>… y {fmt(Math.max(0, personas.length - 6))} personas más</p>
        </div>

        <div className="tarjeta lado">
          <div className="lado-cabeza">
            <span className="icono-caja"><ShieldCheck size={22} /></span>
            <div><b style={{ fontSize: 19 }}>Con la Capa de Confianza</b><div className="sub">La agencia pide; la capa decide qué entregar</div></div>
          </div>

          {etapa === -1 ? (
            <div className="vacio">
              <ShieldCheck size={44} color="var(--marca)" />
              <span>La agencia ya no entra a la base. Hace su pedido a la Capa de Confianza.</span>
              <button className="btn primario grande" onClick={enviar}><Send size={20} /> Enviar el pedido por la capa</button>
            </div>
          ) : (
            ETAPAS.map((e, i) => {
              const est = etapa > i ? 'hecha' : etapa === i ? 'activa' : '';
              const resultado = res && [
                res.conPermiso !== undefined ? <><Contador valor={res.conPermiso} duracion={700} /> de {fmt(res.total)}</> : null,
                etapa > 1 ? '3 datos menos' : null,
                res.ejemplo && etapa > 2 ? res.ejemplo.slice(3, 11) : null,
                res.grupos && etapa > 3 ? `${res.grupos.length} grupos` : null,
              ][i];
              return (
                <div className={`etapa ${est}`} key={e.titulo}>
                  <span className="icono-caja">{est === 'hecha' ? <Check size={22} /> : est === 'activa' ? <Loader size={20} className="girando" /> : <e.icono size={22} />}</span>
                  <span><b>{e.titulo}</b><br /><span className="sub">{e.texto}</span></span>
                  <span className="resultado">{est ? resultado : ''}</span>
                </div>
              );
            })
          )}

          {etapa === 4 && res && (
            <>
              <b style={{ fontSize: 17, marginTop: 6 }}>Lo que recibe la agencia:</b>
              <div className="rejilla r2" style={{ gap: 10 }}>
                {res.grupos.slice(0, 6).map((g, i) => (
                  <div className="grupo" key={`${g.rango}-${g.region}`} style={{ animationDelay: `${i * 90}ms` }}>
                    <span className="cuantos">{g.n} personas</span>
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{g.rango} · {g.region}</span>
                    <span className="personitas">{Array.from({ length: Math.min(g.n, 14) }).map((_, k) => <UserRound key={k} size={14} />)}</span>
                  </div>
                ))}
              </div>
              {res.grupos.length > 6 && <p className="sub">… y {res.grupos.length - 6} grupos más.</p>}
              <button className="btn chico" style={{ alignSelf: 'flex-start' }} onClick={() => { setEtapa(-1); setRes(null); }}>Repetir</button>
            </>
          )}
        </div>
      </div>

      {etapa === 4 && res && (
        <Conclusion>
          <b>La campaña llega igual a los {fmt(res.entregados)} clientes que aceptaron.</b> La farmacia envía el mensaje; la agencia nunca conoce nombres, teléfonos ni medicamentos.
        </Conclusion>
      )}
    </Escena>
  );
}
