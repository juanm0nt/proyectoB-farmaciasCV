import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

export function Escena({ paso, pregunta, bajada, children }) {
  return (
    <div className="escena">
      <div className="escena-cabeza">
        {paso && <div className="kicker">{paso}</div>}
        <h1>{pregunta}</h1>
        {bajada && <p className="bajada">{bajada}</p>}
      </div>
      {children}
    </div>
  );
}

export function Conclusion({ children }) {
  return (
    <div className="conclusion">
      <div className="icono"><Sparkles size={22} /></div>
      <div>{children}</div>
    </div>
  );
}

export function Interruptor({ valor, onCambio }) {
  return (
    <div className="interruptor" role="tablist" aria-label="Comparar hoy con la Capa de Confianza">
      <button className={`hoy ${valor === 'hoy' ? 'activo' : ''}`} onClick={() => onCambio('hoy')}>Hoy</button>
      <button className={`capa ${valor === 'capa' ? 'activo' : ''}`} onClick={() => onCambio('capa')}>Con la Capa de Confianza</button>
    </div>
  );
}

/** Número que sube animado hasta `valor`. */
export function Contador({ valor, duracion = 900 }) {
  const [n, setN] = useState(0);
  const desde = useRef(0);
  useEffect(() => {
    const inicio = performance.now();
    const origen = desde.current;
    let id;
    const paso = (t) => {
      const p = Math.min(1, (t - inicio) / duracion);
      const e = 1 - Math.pow(1 - p, 3);
      const v = Math.round(origen + (valor - origen) * e);
      setN(v);
      if (p < 1) id = requestAnimationFrame(paso);
      else desde.current = valor;
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, duracion]);
  return <>{n.toLocaleString('es-CL')}</>;
}

export const fmt = (n) => n.toLocaleString('es-CL');
