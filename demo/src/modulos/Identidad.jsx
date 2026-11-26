import { useState } from 'react';
import { Encabezado, Conmutador, Cifra, Aviso } from '../componentes/ui.jsx';
import { ROLES, CATEGORIAS_DATO, ETIQUETA_NIVEL, PERMISOS_HOY, enmascarar } from '../lib/roles.js';
import clientes from '../datos/clientes.json';
import compras from '../datos/compras.json';

const cliente = clientes[3];
const compra = compras.find((c) => c.clienteId === cliente.id && c.diagnosticoReceta) || compras.find((c) => c.clienteId === cliente.id);

// Cuentas detectadas en la revisión de accesos (simulado, basado en el hallazgo H3).
const REVISION = [
  { cuenta: 'admin_bd', tipo: 'Genérica compartida', motivo: 'Usada por 6 personas; sin dueño', accion: 'Reemplazar por cuentas nominativas + PAM' },
  { cuenta: 'mkt_agencia', tipo: 'Proveedor', motivo: 'Lectura total de la base de compras', accion: 'Revocar; usar la pasarela' },
  { cuenta: 'p.soto', tipo: 'Ex empleado', motivo: 'Desvinculado hace 7 meses; cuenta activa', accion: 'Baja automática desde RR.HH.' },
  { cuenta: 'soporte_pos', tipo: 'Proveedor', motivo: 'Escritorio remoto permanente', accion: 'ZTNA con aprobación por ticket' },
  { cuenta: 'caja_temp_12', tipo: 'Temporal', motivo: 'Creada para Cyber; nunca eliminada', accion: 'Expiración automática' },
];

function valorPara(nivel, valor, tipo) {
  if (nivel === 'completo') return <span>{valor}</span>;
  if (nivel === 'enmascarado') return <span>{enmascarar(valor, tipo)}</span>;
  if (nivel === 'token') return <code style={{ color: '#5b3aa8' }}>tok:k-•••:{btoa(String(valor)).slice(3, 15)}…</code>;
  if (nivel === 'agregado') return <span className="bloqueado">Solo en segmentos agregados (≥ 5 personas)</span>;
  return <span className="bloqueado">Sin acceso</span>;
}

export default function Identidad() {
  const [modo, setModo] = useState('capa');
  const [rolId, setRolId] = useState('cajero');
  const rol = ROLES.find((r) => r.id === rolId);
  const permisos = modo === 'hoy'
    ? Object.fromEntries(CATEGORIAS_DATO.map((c) => [c.id, PERMISOS_HOY[rolId]]))
    : rol.permisos;

  const ficha = [
    ['Nombre', cliente.nombre, 'ident', 'nombre'],
    ['RUT', cliente.rut, 'ident', 'rut'],
    ['Correo', cliente.email, 'contacto', 'email'],
    ['Teléfono', cliente.telefono, 'contacto', 'telefono'],
    ['Producto', compra.producto, 'comprasSalud', 'categoria'],
    ['Principio activo', compra.principioActivo, 'comprasSalud', 'categoria'],
    ['Diagnóstico (receta)', compra.diagnosticoReceta || 'Hipertensión esencial (I10)', 'recetas', 'categoria'],
    ['Boleta', `B-0045521 · $${compra.monto.toLocaleString('es-CL')}`, 'factura', 'otro'],
  ];

  return (
    <div className="pila">
      <Encabezado
        kicker="Módulo 2 · Identidad única (IAM)"
        titulo="Cada persona ve solo lo que su función necesita"
        bajada="Un solo login con doble factor (SSO + MFA) para empleados y proveedores, roles por función y revisión trimestral de accesos. La misma ficha de cliente se ve distinta según quién la abre."
        real="enmascaramiento según rol"
        simulado="proveedor de identidad (Keycloak o IdP comercial)"
        hallazgos={['H3']}
        leyes={['21.719 · deber de seguridad', '21.663 art. 7']}
      />

      <div className="fila entre">
        <Conmutador
          valor={modo}
          onCambio={setModo}
          opciones={[
            { valor: 'hoy', etiqueta: 'Hoy (auditoría)', tono: 'malo' },
            { valor: 'capa', etiqueta: 'Con la Capa de Confianza', tono: 'bueno' },
          ]}
        />
        <label className="campo">
          Ver como
          <select value={rolId} onChange={(e) => setRolId(e.target.value)}>
            {ROLES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </select>
        </label>
      </div>

      <div className="rejilla r2">
        <div className="tarjeta">
          <div className="fila entre">
            <h3>Ficha de cliente vista por: {rol.nombre}</h3>
            {modo === 'capa'
              ? <span className="insignia real"><span className="punto" />SSO + MFA</span>
              : <span className="insignia" style={{ background: 'var(--peligro-suave)', color: 'var(--peligro)' }}>Usuario y clave compartidos</span>}
          </div>
          <p className="sub" style={{ marginBottom: 12 }}>{modo === 'capa' ? rol.nota : 'Hoy no hay roles: quien entra a la base ve todo.'}</p>
          <div className="registro-ficha">
            {ficha.map(([k, v, cat, tipo]) => (
              <div key={k} style={{ display: 'contents' }}>
                <div className="k">{k}</div>
                <div>{valorPara(permisos[cat], v, tipo)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="tarjeta">
          <h3>Matriz de roles y permisos</h3>
          <p className="sub">Publicada en <code>kit/matriz-iam.csv</code>. Fila resaltada: rol seleccionado.</p>
          <div className="tabla-envoltura mt">
            <table>
              <thead>
                <tr><th>Rol</th>{CATEGORIAS_DATO.map((c) => <th key={c.id} title={c.ejemplo}>{c.nombre}</th>)}</tr>
              </thead>
              <tbody>
                {ROLES.map((r) => (
                  <tr key={r.id} className={`clic ${r.id === rolId ? 'sel' : ''}`} onClick={() => setRolId(r.id)}>
                    <td><b style={{ fontSize: 12.5 }}>{r.nombre}</b></td>
                    {CATEGORIAS_DATO.map((c) => {
                      const n = modo === 'hoy' ? PERMISOS_HOY[r.id] : r.permisos[c.id];
                      return <td key={c.id}><span className={`chip-celda p-${n}`}>{ETIQUETA_NIVEL[n]}</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="rejilla r4">
        <Cifra valor={modo === 'hoy' ? '214' : '38'} etiqueta="cuentas con acceso a la base de compras" tono={modo === 'hoy' ? 'peligro' : 'ok'} />
        <Cifra valor={modo === 'hoy' ? '37' : '0'} etiqueta="cuentas genéricas o compartidas" tono={modo === 'hoy' ? 'peligro' : 'ok'} />
        <Cifra valor={modo === 'hoy' ? '12' : '0'} etiqueta="cuentas de ex empleados activas" tono={modo === 'hoy' ? 'peligro' : 'ok'} />
        <Cifra valor={modo === 'hoy' ? '0 %' : '100 %'} etiqueta="usuarios con doble factor" tono={modo === 'hoy' ? 'peligro' : 'ok'} />
      </div>

      <div className="tarjeta">
        <div className="fila entre">
          <div>
            <h3>Primera revisión de accesos</h3>
            <p className="sub">Cuentas de riesgo que la revisión trimestral detecta y la acción que corresponde.</p>
          </div>
          <span className="insignia simulado"><span className="punto" />Simulado</span>
        </div>
        <div className="tabla-envoltura mt">
          <table>
            <thead><tr><th>Cuenta</th><th>Tipo</th><th>Motivo</th><th>Acción con la capa</th></tr></thead>
            <tbody>
              {REVISION.map((r) => (
                <tr key={r.cuenta}>
                  <td><code>{r.cuenta}</code></td><td>{r.tipo}</td><td>{r.motivo}</td>
                  <td>{modo === 'capa' ? <span style={{ color: 'var(--ok)', fontWeight: 600 }}>✓ {r.accion}</span> : <span className="bloqueado">Sin revisión</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modo === 'hoy' && (
        <Aviso tono="peligro" titulo="Lo que encontró la auditoría">
          No se sabe qué empleados acceden a qué datos. Un cajero puede ver diagnósticos y un proveedor tiene la misma visibilidad que un químico farmacéutico.
        </Aviso>
      )}
    </div>
  );
}
