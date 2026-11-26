# Playbook · Protocolo de doble reloj

**Objetivo:** que un mismo incidente se reporte a tiempo a los dos reguladores, sin improvisar.

- **Reloj 1 · ANCI / CSIRT Nacional** (Ley 21.663, art. 9; DS 295/2024): plazos fijos en horas.
- **Reloj 2 · Agencia de Protección de Datos** (Ley 21.719, reporte de vulneraciones): «sin dilaciones indebidas». La ley no fija horas, así que el plan usa una **meta interna de 72 h**. Rige desde el 15-oct-2027 (Ley 21.855); mientras tanto se aplica igual como buena práctica.

**Ambos relojes parten en el momento de la detección** (cuando la empresa toma conocimiento del incidente).

## Roles

| Rol | Titular | Suplente | Responsabilidad |
|---|---|---|---|
| Líder de incidente | CISO | Jefe de infraestructura | Declara el incidente, coordina, envía reportes a la ANCI |
| Riesgo a titulares | DPO | Analista de cumplimiento | Evalúa datos afectados, notifica a la Agencia y a los clientes |
| Legal | Fiscal / abogado | Estudio externo | Valida comunicaciones regulatorias |
| Comunicaciones | Gerente de comunicaciones | — | Aviso a clientes y prensa |
| Operación técnica | TI + SOC externo | — | Contención, erradicación, recuperación |

Contactos 24/7 en una hoja aparte, revisada cada trimestre.

## Línea de tiempo

| Plazo desde la detección | Reloj 1 · ANCI | Reloj 2 · Agencia de Datos | Acciones técnicas |
|---|---|---|---|
| **0–30 min** | Declarar incidente P1 en la torre de control | Avisar al DPO | Aislar la zona afectada; preservar evidencia |
| **≤ 3 h** | **Alerta temprana** (plantilla `alerta-temprana-anci.md`) | Iniciar evaluación de riesgo a titulares | Rotar credenciales administrativas; bloquear cuentas genéricas o inactivas |
| **≤ 24 h** | Segundo informe **solo si es OIV** | Estimar titulares y categorías de datos afectados | Verificar respaldos inmutables |
| **≤ 72 h** | **Segundo informe** (servicio esencial) | **Meta interna:** notificar a la Agencia y avisar a los titulares si hay datos sensibles o riesgo alto | Restaurar servicio desde respaldo limpio |
| **≤ 7 días** | Plan de acción **solo si es OIV** | Registro interno completo | Erradicación y endurecimiento |
| **≤ 15 días** (desde la alerta temprana) | **Informe final** | Medidas correctivas documentadas | Lecciones aprendidas; actualizar la matriz de riesgos |

## Árbol de decisión rápido

1. **¿Afecta la disponibilidad, integridad o confidencialidad de un servicio o de datos?** → Sí: incidente. Arranca el reloj.
2. **¿Es significativo según la ANCI?** (número de personas, duración, extensión geográfica, interrupción del servicio). → Sí o dudoso: **reportar**. Ante la duda, se reporta.
3. **¿Hay datos personales involucrados?** → Sí: activar el reloj 2.
4. **¿Hay datos de salud o riesgo alto para los titulares?** → Sí: aviso a cada titular afectado.
5. **¿Los datos de salud estaban tokenizados y las llaves no fueron comprometidas?** → Documentarlo: reduce el riesgo para los titulares, pero no elimina la notificación a la Agencia.

## Lista de verificación de las primeras 3 horas

- [ ] Incidente declarado y registrado con hora exacta de detección
- [ ] Zona afectada aislada (segmentación)
- [ ] Credenciales de administración rotadas; cuentas genéricas e inactivas bloqueadas (la ANCI pide informar estas medidas en la alerta temprana)
- [ ] Evidencia preservada (logs del SIEM, imágenes de discos)
- [ ] DPO evaluando datos afectados
- [ ] Alerta temprana enviada por el portal de la ANCI
- [ ] Comité de crisis convocado

## Ejercicios

- Simulacro de mesa **semestral** (ej.: ransomware en el e-commerce, filtración por proveedor).
- Indicador: **alerta temprana en ≤ 3 h en el 100 % de los simulacros**.
- La demo incluye un simulacro con el escenario de ransomware (módulo «Torre de control»).
