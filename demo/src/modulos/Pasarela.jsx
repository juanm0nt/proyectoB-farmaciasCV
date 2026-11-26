import { useMemo, useState } from 'react';
import { Encabezado, Conmutador, Cifra, Aviso, fmt } from '../componentes/ui.jsx';
import clientes from '../datos/clientes.json';
import compras from '../datos/compras.json';
import { seudonimizar, tokenizar, destokenizar, rotarLlaves, registrar, leerBitacora, infoLlaves, inicializarLlaves } from '../lib/cripto.js';
import { ROLES } from '../lib/roles.js';

const K = 5;
const CATEGORIAS = ['Diabetes', 'Hipertensión', 'Salud mental', 'Tiroides', 'Colesterol', 'Respiratorio', 'Salud sexual y reproductiva'];
const REGIONES = ['Todas', ...new Set(clientes.map((c) => c.region))];
const porId = Object.fromEntries(clientes.map((c) => [c.id, c]));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const rangoEdad = (e) => (e < 35 ? '18–34' : e < 50 ? '35–49' : e < 65 ? '50–64' : '65+');

const PASOS = [
  { t: 'Autenticación del proveedor', d: 'ZTNA + certificado + token de API con alcance «segmentos». Sin VPN ni credenciales de base de datos.' },
  { t: 'Contrato de mandato vigente', d: 'La pasarela solo atiende a proveedores con contrato de mandato (DPA) y finalidad registrada en el RAT.' },
  { t: 'Filtro de consentimiento', d: 'Solo clientes con consentimiento expreso para usar datos de salud con fines de marketing (art. 16).' },
  { t: 'Minimización', d: 'Se eliminan nombre, RUT, contacto y diagnóstico. Quedan rango etario, región, categoría y frecuencia.' },
  { t: 'Seudonimización (HMAC-SHA256)', d: 'Cada cliente recibe un seudónimo distinto por campaña: no se puede cruzar entre campañas.' },
  { t: `k-anonimato (k = ${K})`, d: `Grupos con menos de ${K} personas se generalizan (región → «Zona sur») o se suprimen.` },
  { t: 'Bitácora de auditoría', d: 'La entrega queda registrada con hash encadenado (SHA-256).' },
];

function personasDelSegmento(categoria, region) {
  const ids = new Map();
  for (const v of compras) {
    if (v.categoria !== categoria) continue;
    const c = porId[v.clienteId];
    if (region !== 'Todas' && c.region !== region) continue;
    const prev = ids.get(c.id) || { cliente: c, compras: [], diagnostico: null };
    prev.compras.push(v);
    if (v.diagnosticoReceta) prev.diagnostico = v.diagnosticoReceta;
    ids.set(c.id, prev);
  }
  return [...ids.values()];
}

export default function Pasarela() {
  const [modo, setModo] = useState('capa');
  const [categoria, setCategoria] = useState('Salud mental');
  const [region, setRegion] = useState('Todas');
  const [paso, setPaso] = useState(-1);
  const [res, setRes] = useState(null);
  const [corriendo, setCorriendo] = useState(false);

  const personas = useMemo(() => personasDelSegmento(categoria, region), [categoria, region]);
  const sinConsentimiento = personas.filter((p) => !p.cliente.consentimientoSalud).length;

  const reiniciar = (fn) => (v) => { fn(v); setPaso(-1); setRes(null); };

  async function solicitar() {
    setCorriendo(true); setRes(null);
    const r = { campana: `CMP-${Date.now().toString(36).toUpperCase()}` };
    setPaso(0); await espera(550);
    r.autenticacion = 'agencia-mkt · cert. válido';
    setPaso(1); await espera(500);
    r.contrato = 'DPA-2026-014 vigente';
    setPaso(2); await espera(550);
    const conConsent = personas.filter((p) => p.cliente.consentimientoSalud);
    r.total = personas.length; r.conConsent = conConsent.length;
    setPaso(3); await espera(500);
    const minimizados = conConsent.map((p) => ({ id: p.cliente.id, rango: rangoEdad(p.cliente.edad), region: p.cliente.region, categoria, compras: p.compras.length }));
    r.camposEliminados = 6;
    setPaso(4); await espera(400);
    for (const m of minimizados) m.seudonimo = await seudonimizar(m.id, r.campana);
    setPaso(5); await espera(550);
    // k-anonimato con generalización progresiva
    const grupo = (arr, f) => arr.reduce((acc, x) => ((acc[f(x)] ||= []).push(x), acc), {});
    const g1 = grupo(minimizados, (x) => `${x.rango}|${x.region}`);
    const entregados = []; const pendientes = [];
    Object.values(g1).forEach((g) => (g.length >= K ? entregados.push(...g) : pendientes.push(...g)));
    const g2 = grupo(pendientes, (x) => x.rango);
    let generalizados = 0, suprimidos = 0;
    Object.values(g2).forEach((g) => {
      if (g.length >= K) { g.forEach((x) => { x.region = 'Zona sur'; }); entregados.push(...g); generalizados += g.length; }
      else suprimidos += g.length;
    });
    r.entregados = entregados.sort((a, b) => a.rango.localeCompare(b.rango));
    r.generalizados = generalizados; r.suprimidos = suprimidos;
    setPaso(6); await espera(450);
    r.registro = await registrar({ actor: 'agencia-mkt', accion: 'entrega_segmento', campana: r.campana, filtro: `${categoria} / ${region}`, filas: entregados.length });
    setPaso(7); setRes(r); setCorriendo(false);
  }

  const agregado = res && ['18–34', '35–49', '50–64', '65+'].map((rg) => ({ rg, n: res.entregados.filter((x) => x.rango === rg).length }));
  const maxAg = agregado ? Math.max(1, ...agregado.map((a) => a.n)) : 1;

  return (
    <div className="pila">
      <Encabezado
        kicker="Módulo 3 · Pasarela para terceros + Cifrado y tokenización"
        titulo="Marketing sigue trabajando, pero sin ver datos de salud"
        bajada="El proveedor de marketing deja de conectarse a la base de compras. Pide un segmento a la pasarela y recibe solo datos seudonimizados y agregados, de clientes que dieron su consentimiento expreso."
        real="consentimiento, seudonimización HMAC, k-anonimato, tokenización AES-GCM y bitácora"
        simulado="autenticación ZTNA"
        hallazgos={['H1', 'H7']}
        leyes={['21.719 art. 16 · consentimiento expreso', '21.719 · encargados y transferencias']}
      />

      <div className="fila entre">
        <Conmutador valor={modo} onCambio={setModo} opciones={[
          { valor: 'hoy', etiqueta: 'Hoy: acceso directo', tono: 'malo' },
          { valor: 'capa', etiqueta: 'Con la pasarela', tono: 'bueno' },
        ]} />
        <div className="fila">
          <label className="campo">Segmento pedido por marketing
            <select value={categoria} onChange={(e) => reiniciar(setCategoria)(e.target.value)} disabled={corriendo}>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="campo">Región
            <select value={region} onChange={(e) => reiniciar(setRegion)(e.target.value)} disabled={corriendo}>
              {REGIONES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </div>

      {modo === 'hoy' ? (
        <>
          <Aviso tono="peligro" titulo={`La agencia ve ${fmt(personas.length)} personas identificables que compran medicamentos de «${categoria}»`}>
            {fmt(sinConsentimiento)} de ellas ({Math.round((sinConsentimiento / Math.max(1, personas.length)) * 100)} %) nunca dieron consentimiento expreso para ese uso.
            Así accede hoy el proveedor: con una réplica directa de la base.
          </Aviso>
          <div className="tabla-envoltura" style={{ maxHeight: 440 }}>
            <table>
              <thead><tr><th>Nombre</th><th>RUT</th><th>Teléfono</th><th>Medicamento</th><th>Diagnóstico</th><th>Consentimiento</th></tr></thead>
              <tbody>
                {personas.slice(0, 40).map((p) => (
                  <tr key={p.cliente.id}>
                    <td>{p.cliente.nombre}</td><td className="mono">{p.cliente.rut}</td><td className="mono">{p.cliente.telefono}</td>
                    <td>{p.compras[0].producto}</td><td>{p.diagnostico || '—'}</td>
                    <td>{p.cliente.consentimientoSalud ? <span className="estado a-tiempo">Sí</span> : <span className="estado atrasado">No</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="rejilla r2">
          <div className="tarjeta">
            <div className="fila entre">
              <h3>Solicitud de la agencia a la pasarela</h3>
              <button className="btn primario" onClick={solicitar} disabled={corriendo}>{corriendo ? 'Procesando…' : res ? 'Solicitar de nuevo' : 'Solicitar segmento'}</button>
            </div>
            <div className="mt">
              {PASOS.map((p, i) => {
                const estado = paso > i || paso === 7 ? 'hecho' : paso === i ? 'activo' : '';
                const out = res && [
                  res.autenticacion, res.contrato, `${res.conConsent} de ${res.total}`, `−${res.camposEliminados} campos`,
                  res.entregados[0]?.seudonimo, `${res.generalizados} gen. · ${res.suprimidos} supr.`, res.registro.hash.slice(0, 10) + '…',
                ][i];
                return (
                  <div key={p.t} className={`paso ${estado}`}>
                    <div className="paso-ico">{estado === 'hecho' ? '✓' : i + 1}</div>
                    <div><h4>{p.t}</h4><p>{p.d}</p></div>
                    <div className="resultado">{out}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pila">
            {!res && <Aviso tono="info" titulo="Presiona «Solicitar segmento»">La pasarela procesa la solicitud en el momento con los datos ficticios del segmento elegido.</Aviso>}
            {res && (
              <>
                <div className="rejilla r3">
                  <Cifra valor={res.total} etiqueta="personas en el segmento" />
                  <Cifra valor={res.entregados.length} etiqueta="entregadas, seudonimizadas" tono="ok" />
                  <Cifra valor={res.total - res.entregados.length} etiqueta="excluidas (sin consentimiento o k < 5)" tono="peligro" />
                </div>
                <div className="tarjeta">
                  <h3>Lo que recibe la agencia</h3>
                  <p className="sub">Campaña <code>{res.campana}</code> · categoría «{categoria}». Sin nombre, RUT, contacto ni diagnóstico.</p>
                  <div className="tabla-envoltura mt" style={{ maxHeight: 230 }}>
                    <table>
                      <thead><tr><th>Seudónimo</th><th>Rango etario</th><th>Región</th><th className="num">Compras</th></tr></thead>
                      <tbody>
                        {res.entregados.slice(0, 30).map((x) => (
                          <tr key={x.seudonimo}><td className="mono">{x.seudonimo}</td><td>{x.rango}</td><td>{x.region}</td><td className="num">{x.compras}</td></tr>
                        ))}
                        {res.entregados.length === 0 && <tr><td colSpan={4} className="bloqueado">Ningún grupo alcanza k = {K}: no se entrega nada. Prueba con «Todas» las regiones.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt">
                    {agregado.map((a) => (
                      <div key={a.rg} className="fila" style={{ gap: 10, marginBottom: 6 }}>
                        <span style={{ width: 52, fontSize: 13, color: 'var(--apagado)' }}>{a.rg}</span>
                        <div style={{ flex: 1, background: '#ebe9e2', borderRadius: 4, height: 16 }}>
                          <div style={{ width: `${(a.n / maxAg) * 100}%`, background: 'var(--marca)', height: '100%', borderRadius: 4 }} />
                        </div>
                        <span style={{ width: 30, textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{a.n}</span>
                      </div>
                    ))}
                  </div>
                  <p className="sub mt">La campaña se envía <b>a través de la pasarela</b>: la farmacia contacta al cliente; la agencia nunca recibe su correo ni su teléfono.</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Tokenizacion />
      <Bitacora key={res?.registro?.hash || 'b'} />
    </div>
  );
}

function Tokenizacion() {
  const muestra = useMemo(() => compras.filter((c) => c.diagnosticoReceta).slice(0, 4), []);
  const [fila, setFila] = useState(0);
  const [tokens, setTokens] = useState(null);
  const [rol, setRol] = useState('cajero');
  const [salida, setSalida] = useState(null);
  const [llave, setLlave] = useState(null);

  const v = muestra[fila];
  const c = porId[v.clienteId];

  async function tokenizarFila() {
    await inicializarLlaves();
    setLlave(infoLlaves());
    setTokens({ rut: await tokenizar(c.rut), activo: await tokenizar(v.principioActivo), diag: await tokenizar(v.diagnosticoReceta) });
    setSalida(null);
  }
  async function verOriginal() {
    if (rol !== 'qf') {
      await registrar({ actor: rol, accion: 'destokenizar_denegado', recurso: v.id });
      setSalida({ ok: false, txt: `Acceso denegado: el rol «${ROLES.find((r) => r.id === rol).nombre}» no puede ver datos de salud. El intento quedó en la bitácora.` });
      return;
    }
    try {
      const plano = { rut: await destokenizar(tokens.rut), activo: await destokenizar(tokens.activo), diag: await destokenizar(tokens.diag) };
      await registrar({ actor: 'qf', accion: 'destokenizar', recurso: v.id, motivo: 'dispensación' });
      setSalida({ ok: true, txt: `RUT ${plano.rut} · ${plano.activo} · ${plano.diag}` });
    } catch (e) {
      setSalida({ ok: false, txt: e.message });
    }
  }
  async function rotar() {
    await rotarLlaves();
    setLlave(infoLlaves());
    setSalida({ ok: false, txt: 'Llave rotada. Los tokens anteriores ya no se pueden descifrar: en producción se re-tokenizan en lote con la llave nueva.' });
  }

  return (
    <div className="tarjeta">
      <div className="fila entre">
        <div>
          <h3>Cifrado y tokenización de datos de salud</h3>
          <p className="sub">Diagnósticos, recetas y RUT asociado a medicamentos se guardan como tokens AES-256-GCM. Si se filtra la base, no se pueden leer.</p>
        </div>
        <span className="insignia real"><span className="punto" />Real: Web Crypto API</span>
      </div>
      <div className="rejilla r2 mt">
        <div>
          <div className="fila">
            <label className="campo">Registro de compra
              <select value={fila} onChange={(e) => { setFila(+e.target.value); setTokens(null); setSalida(null); }}>
                {muestra.map((m, i) => <option key={m.id} value={i}>{m.id} · {m.producto}</option>)}
              </select>
            </label>
            <button className="btn primario" style={{ alignSelf: 'flex-end' }} onClick={tokenizarFila}>Tokenizar</button>
          </div>
          <div className="registro-ficha mt">
            <div className="k">RUT</div><div className="mono">{tokens ? tokens.rut.slice(0, 44) + '…' : c.rut}</div>
            <div className="k">Principio activo</div><div className="mono">{tokens ? tokens.activo.slice(0, 44) + '…' : v.principioActivo}</div>
            <div className="k">Diagnóstico</div><div className="mono">{tokens ? tokens.diag.slice(0, 44) + '…' : v.diagnosticoReceta}</div>
          </div>
          {llave && <p className="sub mt">Llave activa <code>{llave.version}</code> (en producción: KMS con rotación programada).</p>}
        </div>
        <div>
          <div className="fila">
            <label className="campo">Intentar ver el original como
              <select value={rol} onChange={(e) => setRol(e.target.value)}>
                {ROLES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            </label>
            <button className="btn" style={{ alignSelf: 'flex-end' }} disabled={!tokens} onClick={verOriginal}>Destokenizar</button>
            <button className="btn" style={{ alignSelf: 'flex-end' }} disabled={!tokens} onClick={rotar}>Rotar llave</button>
          </div>
          {salida && <div className="mt"><Aviso tono={salida.ok ? 'ok' : 'peligro'}>{salida.txt}</Aviso></div>}
          {!tokens && <p className="sub mt">Primero tokeniza el registro.</p>}
        </div>
      </div>
    </div>
  );
}

function Bitacora() {
  const [, forzar] = useState(0);
  const regs = leerBitacora().slice(-6).reverse();
  return (
    <div className="tarjeta">
      <div className="fila entre">
        <div>
          <h3>Bitácora de auditoría (hash encadenado)</h3>
          <p className="sub">Cada acceso o entrega queda registrado; alterar un registro rompe la cadena.</p>
        </div>
        <button className="btn chico" onClick={() => forzar((n) => n + 1)}>Actualizar</button>
      </div>
      <div className="tabla-envoltura mt">
        <table>
          <thead><tr><th>#</th><th>Hora</th><th>Actor</th><th>Acción</th><th>Hash</th><th>Hash anterior</th></tr></thead>
          <tbody>
            {regs.length === 0 && <tr><td colSpan={6} className="bloqueado">Aún no hay registros.</td></tr>}
            {regs.map((r) => (
              <tr key={r.hash}>
                <td>{r.n}</td><td className="mono">{r.ts.slice(11, 19)}</td><td>{r.actor}</td><td>{r.accion}</td>
                <td className="mono">{r.hash.slice(0, 16)}…</td><td className="mono" style={{ color: 'var(--apagado)' }}>{r.anterior.slice(0, 16)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
