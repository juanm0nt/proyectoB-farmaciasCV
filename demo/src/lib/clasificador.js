// Clasificador REAL basado en reglas: recibe un registro de muestra y asigna a cada campo
// uno de los 4 niveles de la política: Público, Interno, Personal, Sensible-Salud.
// Revisa el NOMBRE del campo y el VALOR (expresiones regulares y vocabulario clínico).

export const NIVELES = ['Público', 'Interno', 'Personal', 'Sensible-Salud'];

const RE = {
  rut: /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  telefono: /^\+?56\s?9[\s\d]{8,}$/,
  coordenadas: /^-?\d{1,2}\.\d+,\s?-?\d{1,3}\.\d+$/,
  cie10: /\([A-Z]\d{2}(\.\d)?\)/,
  cuenta: /^\d{2}-\d{3}-\d{5}-\d$/,
};

const vocabularioSalud = [
  'diagnostico', 'diagnóstico', 'receta', 'principio_activo', 'categoria_terapeutica', 'medicamento', 'licencia_medica',
  'metformina', 'insulina', 'losartán', 'enalapril', 'sertralina', 'escitalopram', 'levotiroxina', 'atorvastatina',
  'salbutamol', 'anticonceptivo', 'antidepresivo', 'diabetes', 'hipertensión', 'salud mental', 'tiroides', 'asma', 'crónicos',
];
const camposPersonales = ['rut', 'nombre', 'email', 'telefono', 'direccion', 'paciente', 'razon_social', 'user_id', 'push_token', 'ubicacion', 'edad', 'cuenta_bancaria', 'medico_rut', 'trabajador'];
const camposInternos = ['sku', 'folio', 'cajero', 'monto', 'iva', 'puntos', 'cargo', 'archivo', 'fecha', 'cifrado', 'ultima_compra'];

const contiene = (texto, lista) => lista.some((t) => texto.includes(t));

export function clasificarCampo(campo, valor) {
  const c = campo.toLowerCase();
  const v = String(valor ?? '').toLowerCase();
  const motivos = [];

  if (contiene(c, vocabularioSalud)) motivos.push(`nombre del campo «${campo}» es clínico`);
  if (RE.cie10.test(String(valor))) motivos.push('valor contiene código CIE-10');
  if (contiene(v, vocabularioSalud)) motivos.push('valor menciona fármaco o condición de salud');
  if (motivos.length) return { nivel: 'Sensible-Salud', motivos };

  if (RE.rut.test(String(valor))) motivos.push('valor con formato RUT');
  if (RE.email.test(String(valor))) motivos.push('valor con formato de correo');
  if (RE.telefono.test(String(valor))) motivos.push('valor con formato de teléfono móvil');
  if (RE.coordenadas.test(String(valor))) motivos.push('valor con coordenadas de ubicación');
  if (RE.cuenta.test(String(valor))) motivos.push('valor con formato de cuenta bancaria');
  if (contiene(c, camposPersonales)) motivos.push(`campo «${campo}» identifica a una persona`);
  if (motivos.length) return { nivel: 'Personal', motivos };

  if (contiene(c, camposInternos)) return { nivel: 'Interno', motivos: ['dato operacional de la empresa'] };
  return { nivel: 'Público', motivos: ['sin indicadores de dato personal'] };
}

export function clasificarRegistro(muestra) {
  const campos = Object.entries(muestra).map(([campo, valor]) => ({ campo, valor, ...clasificarCampo(campo, valor) }));
  const nivelMax = campos.reduce((max, c) => Math.max(max, NIVELES.indexOf(c.nivel)), 0);
  return { campos, nivel: NIVELES[nivelMax] };
}

// Política de conservación (tabla del kit): plazo máximo por nivel y tipo de sistema.
export function conservacionPolitica(sistema, nivel) {
  if (sistema.id === 'factura') return '6 años (obligación tributaria)';
  if (sistema.id === 'recetas') return '2 años desde la dispensación';
  if (sistema.id === 'backup') return '35 días, cifrado e inmutable';
  if (sistema.id === 'rrhh') return 'Relación laboral + 5 años';
  if (nivel === 'Sensible-Salud') return '2 años desde la última compra';
  if (nivel === 'Personal') return '5 años desde la última interacción';
  return 'Según necesidad del proceso';
}
