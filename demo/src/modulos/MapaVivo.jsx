import { useMemo, useState } from 'react';
import { Encabezado, Cifra, Aviso, fmt } from '../componentes/ui.jsx';
import sistemas from '../datos/sistemas.json';
import { clasificarRegistro, conservacionPolitica } from '../lib/clasificador.js';

const ZONAS = [
  { nombre: 'Sucursales / POS', regla: 'Solo hacia la capa; sin salida directa a internet' },
  { nombre: 'E-commerce (DMZ)', regla: 'Expuesta a internet; llega a datos solo por API de la capa' },
  { nombre: 'Enclave de datos sensibles', regla: 'Sin acceso directo de usuarios ni de proveedores; se aísla primero' },
  { nombre: 'Red corporativa', regla: 'Usuarios internos con SSO + MFA' },
  { nombre: 'Proveedores', regla: 'Solo ZTNA por aplicación o API de la pasarela' },
];

function hallazgosDe(s, clasif) {
  const h = [];
  if (clasif.nivel === 'Sensible-Salud' && s.proveedores.length) h.push({ tono: 'peligro', txt: `Datos de salud accesibles por terceros: ${s.proveedores.join(', ')}` });
  if (s.pais !== 'Chile' && clasif.nivel !== 'Público') h.push({ tono: 'alerta', txt: `Datos alojados en ${s.pais}: transferencia internacional (requiere cláusulas tipo)` });
  if (/indefinida/i.test(s.conservacionHoy)) h.push({ tono: 'alerta', txt: 'Sin plazo de conservación definido' });
  if (/sin cifrar/i.test(s.conservacionHoy)) h.push({ tono: 'peligro', txt: 'Respaldo sin cifrar' });
  if (/sin dueño/i.test(s.dueno)) h.push({ tono: 'alerta', txt: 'Sin dueño formal del tratamiento' });
  return h;
}

function descargarRAT(filas) {
  const enc = ['sistema', 'ubicacion', 'pais', 'dueno', 'nivel_maximo', 'campos_sensibles', 'campos_personales', 'base_de_licitud_propuesta', 'conservacion_actual', 'conservacion_politica', 'terceros'];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lineas = filas.map(({ s, c }) => [
    s.nombre, s.ubicacion, s.pais, s.dueno, c.nivel,
    c.campos.filter((x) => x.nivel === 'Sensible-Salud').map((x) => x.campo).join(' | '),
    c.campos.filter((x) => x.nivel === 'Personal').map((x) => x.campo).join(' | '),
    c.nivel === 'Sensible-Salud' ? 'Contrato (venta) / consentimiento expreso para otros fines (art. 16)' : 'Contrato / obligación legal',
    s.conservacionHoy, conservacionPolitica(s, c.nivel), s.proveedores.join(' | ') || '—',
  ].map(esc).join(','));
  const blob = new Blob(['﻿' + [enc.join(','), ...lineas].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'RAT_generado_por_mapa_vivo.csv';
  a.click();
}

export default function MapaVivo() {
  const [progreso, setProgreso] = useState(0); // nº de sistemas escaneados
  const [escaneando, setEscaneando] = useState(false);
  const [sel, setSel] = useState(null);

  const clasificaciones = useMemo(() => Object.fromEntries(sistemas.map((s) => [s.id, clasificarRegistro(s.muestra)])), []);
  const escaneados = sistemas.slice(0, progreso);
  const terminado = progreso === sistemas.length;

  const escanear = () => {
    setEscaneando(true);
    setProgreso(0);
    setSel(null);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setProgreso(i);
      if (i >= sistemas.length) { clearInterval(t); setEscaneando(false); setSel('compras'); }
    }, 280);
  };

  const conSalud = escaneados.filter((s) => clasificaciones[s.id].nivel === 'Sensible-Salud');
  const fuera = escaneados.filter((s) => s.pais !== 'Chile');
  const sinPlazo = escaneados.filter((s) => /indefinida/i.test(s.conservacionHoy));
  const todosHallazgos = escaneados.flatMap((s) => hallazgosDe(s, clasificaciones[s.id]).map((h) => ({ ...h, sistema: s.nombre })));
  const s = sel && sistemas.find((x) => x.id === sel);
  const c = s && clasificaciones[s.id];

  return (
    <div className="pila">
      <Encabezado
        kicker="Módulo 1 · Mapa vivo de datos + Segmentación por zonas"
        titulo="Primero, saber qué datos hay y dónde están"
        bajada="El descubrimiento recorre cada sistema, lee registros de muestra y clasifica cada campo en 4 niveles. El resultado alimenta el Registro de Actividades de Tratamiento (RAT) y asigna cada sistema a una zona de red."
        real="clasificación por reglas y RAT en CSV"
        simulado="conectores a los sistemas"
        hallazgos={['H2', 'H4', 'H6']}
        leyes={['21.719 · deber de seguridad', '21.663 art. 7 · gestión de riesgos']}
      />

      <div className="tarjeta">
        <div className="fila entre">
          <div>
            <h3>Descubrimiento automático</h3>
            <p className="sub">En producción corre cada semana sobre todos los sistemas conectados a la capa.</p>
          </div>
          <div className="fila">
            <button className="btn primario" onClick={escanear} disabled={escaneando}>
              {escaneando ? `Escaneando… ${progreso}/${sistemas.length}` : terminado ? 'Volver a escanear' : 'Ejecutar descubrimiento'}
            </button>
            <button className="btn" disabled={!terminado} onClick={() => descargarRAT(sistemas.map((x) => ({ s: x, c: clasificaciones[x.id] })))}>
              Descargar RAT (.csv)
            </button>
          </div>
        </div>
        <div className="escaneo-barra mt"><div style={{ width: `${(progreso / sistemas.length) * 100}%` }} /></div>
      </div>

      {progreso === 0 && (
        <Aviso tono="peligro" titulo="Situación actual según la auditoría">
          No hay inventario de qué datos personales existen, en qué servidores están, quién accede ni cuánto tiempo se conservan.
          Presiona «Ejecutar descubrimiento».
        </Aviso>
      )}

      {progreso > 0 && (
        <>
          <div className="rejilla r4">
            <Cifra valor={`${escaneados.length}/${sistemas.length}`} etiqueta="sistemas inventariados" tono="marca" />
            <Cifra valor={conSalud.length} etiqueta="con datos Sensible-Salud" tono="peligro" />
            <Cifra valor={fuera.length} etiqueta="con datos alojados fuera de Chile" />
            <Cifra valor={sinPlazo.length} etiqueta="sin plazo de conservación" />
          </div>

          <div className="tabla-envoltura">
            <table>
              <thead>
                <tr>
                  <th>Sistema</th><th>Ubicación</th><th>Dueño</th><th className="num">Registros</th><th className="num">Usuarios con acceso</th>
                  <th>Nivel máximo</th><th>Zona asignada</th><th>Conservación hoy → política</th>
                </tr>
              </thead>
              <tbody>
                {escaneados.map((x) => {
                  const cl = clasificaciones[x.id];
                  return (
                    <tr key={x.id} className={`clic ${sel === x.id ? 'sel' : ''}`} onClick={() => setSel(x.id)}>
                      <td><b>{x.nombre}</b><div className="sub" style={{ fontSize: 12 }}>{x.tipo}</div></td>
                      <td>{x.ubicacion}</td>
                      <td>{x.dueno}</td>
                      <td className="num">{x.registros ? fmt(x.registros) : '—'}</td>
                      <td className="num">{x.usuariosConAcceso}</td>
                      <td><span className={`nivel nivel-${cl.nivel}`}>{cl.nivel}</span></td>
                      <td>{x.zona}</td>
                      <td style={{ fontSize: 12.5 }}>
                        <span style={{ color: 'var(--peligro)' }}>{x.conservacionHoy}</span> → {conservacionPolitica(x, cl.nivel)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {s && (
        <div className="rejilla r2">
          <div className="tarjeta">
            <h3>Campos detectados en «{s.nombre}»</h3>
            <p className="sub">Clasificación ejecutada sobre un registro de muestra (ficticio).</p>
            <div className="tabla-envoltura mt">
              <table>
                <thead><tr><th>Campo</th><th>Valor de muestra</th><th>Nivel</th></tr></thead>
                <tbody>
                  {c.campos.map((f) => (
                    <tr key={f.campo} title={f.motivos.join(' · ')}>
                      <td><code>{f.campo}</code></td>
                      <td style={{ fontSize: 12.5 }}>{String(f.valor)}</td>
                      <td>
                        <span className={`nivel nivel-${f.nivel}`}>{f.nivel}</span>
                        <div style={{ fontSize: 11.5, color: 'var(--apagado)', marginTop: 3 }}>{f.motivos[0]}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="pila">
            <div className="tarjeta">
              <h3>Hallazgos de este sistema</h3>
              <div className="pila mt" style={{ gap: 8 }}>
                {hallazgosDe(s, c).length === 0 && <p className="sub">Sin hallazgos.</p>}
                {hallazgosDe(s, c).map((h) => <Aviso key={h.txt} tono={h.tono}>{h.txt}</Aviso>)}
              </div>
            </div>
            <div className="tarjeta">
              <h3>Segmentación en 5 zonas</h3>
              <p className="sub">Cada sistema descubierto queda asignado a una zona con reglas de tráfico propias.</p>
              <div className="mt">
                {ZONAS.map((z) => (
                  <div className="kv" key={z.nombre} style={z.nombre === s.zona ? { background: 'var(--marca-suave)', margin: '0 -8px', padding: '6px 8px', borderRadius: 6 } : undefined}>
                    <span><b style={{ color: 'var(--tinta)' }}>{z.nombre}</b><br /><small>{z.regla}</small></span>
                    <span style={{ fontSize: 12.5, textAlign: 'right' }}>{sistemas.filter((x) => x.zona === z.nombre).length} sistemas</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {terminado && (
        <div className="tarjeta">
          <h3>Todos los hallazgos del descubrimiento ({todosHallazgos.length})</h3>
          <div className="tabla-envoltura mt">
            <table>
              <tbody>
                {todosHallazgos.map((h, i) => (
                  <tr key={i}>
                    <td style={{ width: 110 }}><span className={`estado ${h.tono === 'peligro' ? 'atrasado' : 'en-curso'}`}>{h.tono === 'peligro' ? 'Crítico' : 'Alto'}</span></td>
                    <td style={{ width: 280 }}><b>{h.sistema}</b></td>
                    <td>{h.txt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
