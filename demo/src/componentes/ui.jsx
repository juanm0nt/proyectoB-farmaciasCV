export function Insignia({ tipo, children }) {
  return (
    <span className={`insignia ${tipo}`}>
      {(tipo === 'real' || tipo === 'simulado') && <span className="punto" />}
      {children}
    </span>
  );
}

export function Encabezado({ kicker, titulo, bajada, real, simulado, hallazgos = [], leyes = [] }) {
  return (
    <header className="encabezado">
      <div>
        <div className="kicker">{kicker}</div>
        <h1>{titulo}</h1>
        <p className="bajada">{bajada}</p>
      </div>
      <div className="encabezado-meta">
        <div className="fila">
          {real && <Insignia tipo="real">Real: {real}</Insignia>}
          {simulado && <Insignia tipo="simulado">Simulado: {simulado}</Insignia>}
        </div>
        <div className="fila">
          {hallazgos.map((h) => <Insignia key={h} tipo="hallazgo">Resuelve {h}</Insignia>)}
        </div>
        <div className="fila">
          {leyes.map((l) => <Insignia key={l} tipo="ley">{l}</Insignia>)}
        </div>
      </div>
    </header>
  );
}

export function Cifra({ valor, etiqueta, tono }) {
  return (
    <div className="tarjeta">
      <div className={`cifra ${tono || ''}`}>{valor}</div>
      <div className="cifra-etq">{etiqueta}</div>
    </div>
  );
}

export function Conmutador({ opciones, valor, onCambio }) {
  return (
    <div className="conmutador" role="tablist">
      {opciones.map((o) => (
        <button key={o.valor} className={`${valor === o.valor ? 'activo' : ''} ${o.tono || ''}`} onClick={() => onCambio(o.valor)}>
          {o.etiqueta}
        </button>
      ))}
    </div>
  );
}

export function Aviso({ tono = 'info', titulo, children }) {
  return (
    <div className={`aviso ${tono}`}>
      <div>
        {titulo && <strong>{titulo}</strong>}
        {children}
      </div>
    </div>
  );
}

export const fmt = (n) => n.toLocaleString('es-CL');
