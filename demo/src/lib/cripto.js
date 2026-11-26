// Criptografía REAL ejecutada en el navegador con la Web Crypto API.
// - Seudonimización: HMAC-SHA256 con una llave secreta que nunca sale de la pasarela.
// - Tokenización: AES-256-GCM; el token es el texto cifrado (bóveda sin estado).
// - Bitácora: SHA-256 encadenado (cada registro incluye el hash del anterior).
// En producción las llaves vivirían en un KMS/HSM con rotación; aquí se generan por sesión.

const enc = new TextEncoder();
const dec = new TextDecoder();

const aHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const aB64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const desdeB64url = (s) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

let llaves = null;

export async function inicializarLlaves() {
  if (llaves) return llaves;
  const hmac = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  llaves = { hmac, aes, version: 'k-' + aHex(crypto.getRandomValues(new Uint8Array(3))), creada: new Date() };
  return llaves;
}

export async function rotarLlaves() {
  llaves = null;
  return inicializarLlaves();
}

export function infoLlaves() {
  return llaves ? { version: llaves.version, creada: llaves.creada } : null;
}

/** Seudónimo estable por campaña: el mismo cliente da el mismo seudónimo dentro de un contexto,
 *  pero seudónimos distintos entre campañas (no se pueden cruzar). */
export async function seudonimizar(valor, contexto = 'general') {
  const { hmac } = await inicializarLlaves();
  const firma = await crypto.subtle.sign('HMAC', hmac, enc.encode(`${contexto}|${valor}`));
  return 'px_' + aHex(firma).slice(0, 12);
}

export async function tokenizar(valor) {
  const { aes, version } = await inicializarLlaves();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, enc.encode(valor));
  const paquete = new Uint8Array(iv.length + cifrado.byteLength);
  paquete.set(iv, 0);
  paquete.set(new Uint8Array(cifrado), iv.length);
  return `tok:${version}:${aB64url(paquete)}`;
}

export async function destokenizar(token) {
  const { aes, version } = await inicializarLlaves();
  const [, ver, cuerpo] = token.split(':');
  if (ver !== version) throw new Error('El token fue emitido con una llave rotada o distinta.');
  const paquete = desdeB64url(cuerpo);
  const plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: paquete.slice(0, 12) }, aes, paquete.slice(12));
  return dec.decode(plano);
}

export async function sha256(texto) {
  return aHex(await crypto.subtle.digest('SHA-256', enc.encode(texto)));
}

// Bitácora de auditoría encadenada (a prueba de alteraciones dentro de la sesión).
const bitacora = [];
export async function registrar(evento) {
  const anterior = bitacora.length ? bitacora[bitacora.length - 1].hash : '0'.repeat(64);
  const registro = { n: bitacora.length + 1, ts: new Date().toISOString(), ...evento, anterior };
  registro.hash = await sha256(JSON.stringify(registro));
  bitacora.push(registro);
  return registro;
}
export const leerBitacora = () => [...bitacora];
