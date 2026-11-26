import { useEffect, useState } from 'react';
import { Stethoscope, CreditCard, Megaphone, Wrench, Skull, Lock, UserRound, KeyRound, ShieldAlert } from 'lucide-react';
import { Escena, Conclusion, Interruptor } from '../componentes/ui.jsx';
import { enmascarar } from '../lib/roles.js';
import { tokenizar, registrar } from '../lib/cripto.js';
import clientes from '../datos/clientes.json';
import compras from '../datos/compras.json';

const cliente = clientes[3];
const compra = compras.find((c) => c.clienteId === cliente.id && c.diagnosticoReceta) || compras.find((c) => c.clienteId === cliente.id);
const diagnostico = compra.diagnosticoReceta || 'Hipertensión esencial (I10)';

const CAMPOS = [
  { id: 'nombre', etiqueta: 'Nombre', valor: cliente.nombre },
  { id: 'rut', etiqueta: 'RUT', valor: cliente.rut },
  { id: 'telefono', etiqueta: 'Teléfono', valor: cliente.telefono },
  { id: 'medicamento', etiqueta: 'Medicamento', valor: compra.producto },
  { id: 'diagnostico', etiqueta: 'Diagnóstico', valor: diagnostico },
];

// ver = visible · parcial = enmascarado · no = sin acceso · cifrado = ilegible
const ROLES = [
  { id: 'qf', nombre: 'Químico farmacéutico', icono: Stethoscope, permisos: { nombre: 'ver', rut: 'ver', telefono: 'parcial', medicamento: 'ver', diagnostico: 'ver' }, frase: 'Ve la receta y el diagnóstico porque los necesita para entregar el medicamento correcto.' },
  { id: 'cajero', nombre: 'Cajero', icono: CreditCard, permisos: { nombre: 'parcial', rut: 'parcial', telefono: 'no', medicamento: 'parcial', diagnostico: 'no' }, frase: 'Ve lo justo para cobrar. No sabe qué enfermedad tiene el cliente.' },
  { id: 'agencia', nombre: 'Agencia de marketing', icono: Megaphone, permisos: { nombre: 'no', rut: 'no', telefono: 'no', medicamento: 'no', diagnostico: 'no' }, frase: 'No ve fichas. Solo recibe grupos anónimos, como verás en el paso 3.' },
  { id: 'ti', nombre: 'Técnico de sistemas', icono: Wrench, permisos: { nombre: 'cifrado', rut: 'cifrado', telefono: 'cifrado', medicamento: 'cifrado', diagnostico: 'cifrado' }, frase: 'Mantiene los sistemas funcionando sin poder leer los datos de los clientes.' },
  { id: 'atacante', nombre: 'Un atacante que robó la base', icono: Skull, permisos: { nombre: 'cifrado', rut: 'cifrado', telefono: 'cifrado', medicamento: 'cifrado', diagnostico: 'cifrado' }, frase: 'Aunque se lleve la base completa, solo obtiene datos cifrados que no puede leer.' },
];

const FRASE_HOY = {
  qf: 'Hoy ve todo, igual que cualquier otra persona con acceso a la base.',
  cajero: 'Hoy un cajero puede ver el diagnóstico de cualquier cliente.',
  agencia: 'Hoy la agencia externa ve nombre, teléfono y medicamento de cada cliente.',
  ti: 'Hoy un técnico puede leer todo el historial de salud de los clientes.',
  atacante: 'Hoy, si alguien roba la base, se lleva los datos de salud listos para leer.',
};

function Valor({ nivel, campo, cifrados }) {
  if (nivel === 'ver') return <span className="v">{campo.valor}</span>;
  if (nivel === 'parcial') {
    const tipo = { nombre: 'nombre', rut: 'rut', telefono: 'telefono', medicamento: 'categoria' }[campo.id];
    return <span className="v parcial">{enmascarar(campo.valor, tipo)}</span>;
  }
  if (nivel === 'cifrado') return <span className="v cifrado">{(cifrados[campo.id] || '').slice(13, 49)}…</span>;
  return <span className="v bloqueado"><Lock size={15} /> No autorizado</span>;
}

export default function Identidad() {
  const [modo, setModo] = useState('hoy');
  const [rolId, setRolId] = useState('cajero');
  const [cifrados, setCifrados] = useState({});
  const rol = ROLES.find((r) => r.id === rolId);

  // Cifrado real (AES-256-GCM en el navegador) de cada campo de la ficha.
  useEffect(() => {
    (async () => {
      const r = {};
      for (const c of CAMPOS) r[c.id] = await tokenizar(c.valor);
      setCifrados(r);
    })();
  }, []);

  useEffect(() => {
    if (modo === 'capa' && Object.values(rol.permisos).includes('no')) registrar({ actor: rol.id, accion: 'acceso_denegado', recurso: cliente.id });
  }, [modo, rolId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Escena
      paso="Paso 2 de 5 · Quién ve qué"
      pregunta="¿Quién puede ver la ficha de un cliente?"
      bajada="Elige a una persona y compara lo que ve hoy con lo que vería con la Capa de Confianza."
    >
      <div className="fila centro"><Interruptor valor={modo} onCambio={setModo} /></div>

      <div className="roles">
        {ROLES.map((r) => (
          <button key={r.id} className={`rol ${r.id === 'atacante' ? 'atacante' : ''} ${rolId === r.id ? 'activo' : ''}`} onClick={() => setRolId(r.id)}>
            <span className="avatar"><r.icono size={26} /></span>
            {r.nombre}
          </button>
        ))}
      </div>

      <div className="tarjeta ficha">
        <div className="ficha-cabeza">
          <span className="ficha-avatar"><UserRound size={28} /></span>
          <div>
            <b style={{ fontSize: 19 }}>Ficha de cliente</b>
            <div className="sub">Vista por: {rol.nombre}</div>
          </div>
          <span style={{ marginLeft: 'auto' }}>
            {modo === 'capa' && rolId !== 'atacante'
              ? <span className="conpermiso fila" style={{ gap: 6, fontSize: 13 }}><KeyRound size={14} /> Entró con clave + código al celular</span>
              : modo === 'hoy' ? <span className="sinpermiso fila" style={{ gap: 6, fontSize: 13 }}><ShieldAlert size={14} /> Sin control de acceso</span> : null}
          </span>
        </div>
        {CAMPOS.map((c) => (
          <div className="campo" key={c.id}>
            <span className="k">{c.etiqueta}</span>
            <Valor key={`${modo}-${rolId}-${c.id}`} nivel={modo === 'hoy' ? 'ver' : rol.permisos[c.id]} campo={c} cifrados={cifrados} />
          </div>
        ))}
      </div>

      <p className="frase-rol">{modo === 'hoy' ? FRASE_HOY[rolId] : rol.frase}</p>

      {modo === 'capa' && (
        <Conclusion>
          <b>Cada persona ve solo lo que su trabajo necesita.</b> Todos entran con doble verificación, y cada intento de ver algo no autorizado queda registrado.
        </Conclusion>
      )}
    </Escena>
  );
}
