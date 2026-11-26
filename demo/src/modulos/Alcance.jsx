import { Encabezado } from '../componentes/ui.jsx';

const REAL = [
  'Seudonimización HMAC-SHA256 por campaña (Web Crypto API)',
  'Tokenización AES-256-GCM, destokenización por rol y rotación de llave',
  'Bitácora de auditoría con hash SHA-256 encadenado',
  'Filtro de consentimiento expreso y k-anonimato (k = 5) con generalización',
  'Clasificador de campos en 4 niveles (reglas + expresiones regulares)',
  'Generación del RAT en CSV a partir del descubrimiento',
  'Enmascaramiento de la ficha de cliente según rol',
  'Cálculo de plazos del doble reloj y plantillas prellenadas',
];
const SIMULADO = [
  'Conectores a los sistemas (los registros de muestra están en JSON)',
  'Proveedor de identidad: SSO, MFA y PAM (Keycloak o IdP comercial)',
  'ZTNA y autenticación de proveedores',
  'SIEM / EDR y eventos del incidente',
  'Envío real de reportes a la ANCI y a la Agencia',
  'Avance del plan mes a mes en el panel',
];
const ELIMINADO = [
  ['Prueba de concepto con Keycloak + Wazuh en contenedores', 'Frágil para una demostración y poco legible para un público no técnico; no cabía en el plazo.'],
  ['Backend y base de datos reales', 'La demo es estática y se ejecuta localmente, para que nada dependa de un servidor el día de la presentación.'],
  ['Portal ARCOP funcional', 'Se documenta el flujo y el plazo en el kit; la pantalla quedó fuera por tiempo.'],
  ['Gestor de consentimientos (interfaz)', 'La demo usa el consentimiento como dato; el diseño del gestor queda en la propuesta.'],
  ['Costos en pesos', 'Requieren cotizaciones reales; se entrega costo relativo por módulo.'],
];

export default function Alcance() {
  return (
    <div className="pila">
      <Encabezado
        kicker="Transparencia técnica"
        titulo="Qué es real, qué es simulado y qué quedó fuera"
        bajada="Un prototipo honesto: lo que se ejecuta de verdad en el navegador, lo que representa una herramienta de producción y lo que decidimos recortar, con su motivo."
      />
      <div className="rejilla r3">
        <div className="tarjeta" style={{ borderTop: '4px solid var(--ok)' }}>
          <h3>Real ({REAL.length})</h3>
          <p className="sub">Lógica que se ejecuta en el navegador.</p>
          <ul className="lista-alcance">{REAL.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="tarjeta" style={{ borderTop: '4px solid var(--info)' }}>
          <h3>Simulado ({SIMULADO.length})</h3>
          <p className="sub">Representado con datos ficticios.</p>
          <ul className="lista-alcance">{SIMULADO.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="tarjeta" style={{ borderTop: '4px solid var(--peligro)' }}>
          <h3>Eliminado ({ELIMINADO.length})</h3>
          <p className="sub">Recortado del alcance, con motivo.</p>
          <ul className="lista-alcance">{ELIMINADO.map(([x, m]) => <li key={x}><b>{x}.</b> <span className="sub">{m}</span></li>)}</ul>
        </div>
      </div>
      <div className="tarjeta">
        <h3>Herramientas de producción propuestas</h3>
        <div className="tabla-envoltura mt">
          <table>
            <thead><tr><th>Módulo</th><th>Opción abierta</th><th>Opción comercial / cloud</th><th>Costo relativo</th></tr></thead>
            <tbody>
              <tr><td>Mapa vivo de datos</td><td>Scripts de descubrimiento propios</td><td>Herramienta DSPM / catálogo de datos</td><td>Bajo–medio</td></tr>
              <tr><td>Identidad única</td><td>Keycloak</td><td>IdP comercial con MFA y PAM</td><td>Medio</td></tr>
              <tr><td>Pasarela para terceros</td><td>API propia + gateway</td><td>Sala limpia de datos</td><td>Bajo</td></tr>
              <tr><td>Cifrado y tokenización</td><td>Vault</td><td>KMS nativo del proveedor cloud</td><td>Medio</td></tr>
              <tr><td>Segmentación por zonas</td><td>Firewall / VLAN existentes</td><td>Microsegmentación + ZTNA</td><td>Bajo–medio</td></tr>
              <tr><td>Torre de control</td><td>Wazuh (SIEM + EDR)</td><td>SIEM cloud + SOC externo 24/7</td><td>Medio–alto</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
