import { useMemo, useState } from 'react';
import { Store, ShoppingCart, Smartphone, Star, Database, FileText, Receipt, Sheet, Cloud, Users, Search, Loader, Building2, Globe, Hourglass, Download, HelpCircle } from 'lucide-react';
import { Escena, Conclusion, Contador } from '../componentes/ui.jsx';
import sistemas from '../datos/sistemas.json';
import { clasificarRegistro, conservacionPolitica } from '../lib/clasificador.js';

// Nombres e íconos en lenguaje cotidiano para cada sistema del inventario.
const AMIGABLE = {
  pos: { nombre: 'Cajas de las sucursales', icono: Store },
  ecom: { nombre: 'Tienda online', icono: ShoppingCart },
  app: { nombre: 'App móvil', icono: Smartphone },
  fidel: { nombre: 'Programa de puntos', icono: Star },
  compras: { nombre: 'Historial de compras', icono: Database },
  recetas: { nombre: 'Recetas escaneadas', icono: FileText },
  factura: { nombre: 'Boletas y facturas', icono: Receipt },
  drive: { nombre: 'Planilla de marketing', icono: Sheet },
  backup: { nombre: 'Copias de seguridad', icono: Cloud },
  rrhh: { nombre: 'Datos de empleados', icono: Users },
};

const CAMPO = {
  rut_cliente: 'RUT del cliente', rut: 'RUT', rut_paciente: 'RUT del paciente', rut_receptor: 'RUT', rut_trabajador: 'RUT del trabajador',
  nombre: 'Nombre', paciente: 'Nombre del paciente', razon_social: 'Nombre', email: 'Correo', telefono: 'Teléfono', direccion: 'Dirección',
  descripcion: 'Producto comprado', producto: 'Producto comprado', favoritos: 'Productos favoritos', principio_activo: 'Medicamento',
  medicamento: 'Medicamento', categoria_frecuente: 'Tipo de tratamiento', categoria_terapeutica: 'Tipo de tratamiento', diagnostico: 'Diagnóstico',
  receta_adjunta: 'Receta adjunta', ultima_ubicacion: 'Ubicación del celular', segmento: 'Grupo de campaña', licencia_medica: 'Licencia médica',
  cuenta_bancaria: 'Cuenta bancaria', medico_rut: 'RUT del médico', edad: 'Edad', contiene: 'Contenido', ultima_compra: 'Última compra',
};
const NIVEL = {
  'Sensible-Salud': { clase: 'salud', texto: 'Datos de salud' },
  Personal: { clase: 'personal', texto: 'Datos personales' },
  Interno: { clase: 'interno', texto: 'Datos internos' },
  Público: { clase: 'interno', texto: 'Datos públicos' },
};

function problemasDe(s, nivel) {
  const p = [];
  if (s.proveedores.length && nivel !== 'Público') p.push({ icono: Building2, txt: `Lo ve una empresa externa: ${s.proveedores.join(', ')}` });
  if (s.pais !== 'Chile') p.push({ icono: Globe, txt: `Está guardado fuera de Chile (${s.pais})` });
  if (/indefinida/i.test(s.conservacionHoy)) p.push({ icono: Hourglass, txt: 'Se guarda para siempre: nadie lo borra' });
  if (/sin cifrar/i.test(s.conservacionHoy)) p.push({ icono: Cloud, txt: 'La copia no está protegida con cifrado' });
  return p;
}

function descargarInventario(clasif) {
  const enc = ['sistema', 'tipo_de_datos', 'donde_esta', 'pais', 'quien_mas_lo_ve', 'se_guarda_hoy', 'se_guardara'];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const filas = sistemas.map((s) => [AMIGABLE[s.id].nombre, NIVEL[clasif[s.id].nivel].texto, s.ubicacion, s.pais, s.proveedores.join(' | ') || '—', s.conservacionHoy, conservacionPolitica(s, clasif[s.id].nivel)].map(esc).join(','));
  const blob = new Blob(['﻿' + [enc.join(','), ...filas].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'inventario_de_datos.csv';
  a.click();
}

export default function MapaVivo() {
  const clasif = useMemo(() => Object.fromEntries(sistemas.map((s) => [s.id, clasificarRegistro(s.muestra)])), []);
  const [revelados, setRevelados] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [sel, setSel] = useState(null);

  const buscar = () => {
    setBuscando(true); setRevelados(0); setSel(null);
    let i = 0;
    const t = setInterval(() => {
      i += 1; setRevelados(i);
      if (i >= sistemas.length) { clearInterval(t); setBuscando(false); setSel('drive'); }
    }, 380);
  };

  const vistos = sistemas.slice(0, revelados);
  const conSalud = vistos.filter((s) => clasif[s.id].nivel === 'Sensible-Salud').length;
  const fuera = vistos.filter((s) => s.pais !== 'Chile').length;
  const sinBorrado = vistos.filter((s) => /indefinida/i.test(s.conservacionHoy)).length;
  const terminado = revelados === sistemas.length;
  const s = sel && sistemas.find((x) => x.id === sel);

  return (
    <Escena
      paso="Paso 1 de 5 · Tus datos"
      pregunta="¿Sabes dónde están los datos de tus clientes?"
      bajada="La auditoría concluyó que la farmacia no lo sabe. La Capa de Confianza revisa cada sistema y muestra qué datos guarda, dónde y quién más los ve."
    >
      <div className="fila entre">
        <button className="btn primario grande" onClick={buscar} disabled={buscando}>
          {buscando ? <><Loader size={20} className="girando" /> Revisando sistemas…</> : <><Search size={20} /> {terminado ? 'Revisar de nuevo' : 'Buscar los datos'}</>}
        </button>
        {terminado && <button className="btn chico fantasma" onClick={() => descargarInventario(clasif)}><Download size={16} /> Descargar inventario (Excel)</button>}
      </div>

      {revelados > 0 && (
        <div className="rejilla r3">
          <div className="tarjeta"><div className="cifra-g rojo"><Contador valor={conSalud} /> de 10</div><div className="cifra-etq">sistemas guardan datos de salud</div></div>
          <div className="tarjeta"><div className="cifra-g"><Contador valor={fuera} /></div><div className="cifra-etq">tienen datos guardados fuera de Chile</div></div>
          <div className="tarjeta"><div className="cifra-g"><Contador valor={sinBorrado} /></div><div className="cifra-etq">nunca borran los datos</div></div>
        </div>
      )}

      <div className="mosaico">
        {sistemas.map((x, i) => {
          const am = AMIGABLE[x.id];
          const revelado = i < revelados;
          const escaneando = buscando && i === revelados;
          const nv = NIVEL[clasif[x.id].nivel];
          const probs = problemasDe(x, clasif[x.id].nivel);
          return (
            <button
              key={x.id}
              className={`baldosa ${!revelado ? 'oculta' : nv.clase} ${escaneando ? 'escaneando' : ''} ${sel === x.id ? 'sel' : ''}`}
              disabled={!revelado}
              onClick={() => setSel(x.id)}
            >
              <span className="icono-caja">{revelado ? <am.icono size={26} /> : escaneando ? <Loader size={24} className="girando" /> : <HelpCircle size={26} />}</span>
              <span className="nombre">{am.nombre}</span>
              {revelado && <span className={`etiqueta ${nv.clase}`}>{nv.texto}</span>}
              {revelado && probs.length > 0 && (
                <span className="alertitas">{probs.map((p) => <span key={p.txt} className="alertita" title={p.txt}><p.icono size={14} /></span>)}</span>
              )}
            </button>
          );
        })}
      </div>

      {revelados > 0 && (
        <div className="fila" style={{ gap: 22, justifyContent: 'center' }}>
          {[[Building2, 'Lo ve una empresa externa'], [Globe, 'Guardado fuera de Chile'], [Hourglass, 'Nunca se borra'], [Cloud, 'Copia sin cifrar']].map(([I, t]) => (
            <span key={t} className="fila sub" style={{ gap: 8 }}><span className="alertita"><I size={14} /></span>{t}</span>
          ))}
          {terminado && <span className="sub">· Haz clic en un sistema para ver el detalle</span>}
        </div>
      )}

      {s && (
        <div className="detalle tarjeta">
          <div>
            <h3 style={{ fontSize: 22, marginBottom: 4 }}>{AMIGABLE[s.id].nombre}</h3>
            <p className="sub" style={{ marginBottom: 10 }}>Esto encontramos en un registro de ejemplo:</p>
            {clasif[s.id].campos.filter((c) => c.nivel !== 'Interno' && c.nivel !== 'Público').map((c) => (
              <div className="dato-linea" key={c.campo}>
                <span>{CAMPO[c.campo] || c.campo}</span>
                <span className="fila" style={{ gap: 8 }}>
                  <span className="valor">{String(c.valor)}</span>
                  <span className={`etiqueta ${NIVEL[c.nivel].clase}`}>{c.nivel === 'Sensible-Salud' ? 'Salud' : 'Personal'}</span>
                </span>
              </div>
            ))}
          </div>
          <div>
            <h3 style={{ fontSize: 20, marginBottom: 6 }}>Problemas detectados</h3>
            {problemasDe(s, clasif[s.id].nivel).map((p) => (
              <div className="problema" key={p.txt}><span className="icono-caja" style={{ background: 'var(--rojo-suave)', color: 'var(--rojo)' }}><p.icono size={18} /></span>{p.txt}</div>
            ))}
            <p className="sub" style={{ marginTop: 10 }}>Haz clic en otro sistema para ver qué guarda.</p>
          </div>
        </div>
      )}

      {terminado && (
        <Conclusion>
          <b>Ahora la farmacia sabe qué tiene.</b> Este inventario se actualiza solo cada semana y es la base de todo lo demás: no se puede proteger lo que no se conoce.
        </Conclusion>
      )}
    </Escena>
  );
}
