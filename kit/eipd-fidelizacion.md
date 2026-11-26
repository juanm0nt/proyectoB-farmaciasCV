# EIPD de ejemplo · Programa de fidelización

Evaluación de Impacto en la Protección de Datos (Ley 21.719, art. 15 ter). Obligatoria porque el tratamiento **usa datos sensibles (salud), a gran escala y con perfilamiento**.

| | |
|---|---|
| **Tratamiento** | Programa de fidelización: puntos, descuentos y campañas personalizadas |
| **Responsable** | [Razón social] · Gerencia de Marketing |
| **Elaboró** | DPO |
| **Consultados** | Marketing, TI, Legal, CISO |
| **Fecha / versión** | [dd-mm-aaaa] · v1 |

## 1. Descripción

- **Titulares:** ~540.000 miembros del programa.
- **Datos:** identificación, contacto, historial de compras, **categoría terapéutica y principio activo** (inferidos de las compras).
- **Finalidades:** (a) acumular y canjear puntos; (b) campañas de marketing general; (c) campañas basadas en condiciones de salud (ej.: recordatorio de reposición para pacientes crónicos).
- **Terceros:** proveedor del CRM (EE.UU.) y agencia de marketing.

## 2. Necesidad y proporcionalidad

| Finalidad | ¿Necesita datos de salud? | Base de licitud | Conclusión |
|---|---|---|---|
| (a) Puntos y canje | No | Contrato | Usar solo identificación y montos |
| (b) Marketing general | No | Consentimiento | Sin categoría terapéutica |
| (c) Campañas por condición de salud | Sí | **Consentimiento expreso, separado y revocable** (art. 16) | Solo vía pasarela, con seudónimos y k-anonimato |

## 3. Riesgos identificados

| # | Riesgo | Probabilidad | Impacto | Nivel inicial |
|---|---|---|---|---|
| R1 | La agencia accede a compras de medicamentos identificables (situación actual, H1) | Alta | Muy alto | **Crítico** |
| R2 | Inferencia de condiciones de salud sin consentimiento | Alta | Alto | **Alto** |
| R3 | Reidentificación a partir de segmentos pequeños | Media | Alto | Alto |
| R4 | Transferencia a EE.UU. (CRM) sin garantías | Media | Medio | Medio |
| R5 | Filtración por cuenta compartida o sin MFA | Media | Muy alto | Alto |
| R6 | Conservación indefinida del historial | Alta | Medio | Medio |

## 4. Medidas

| Riesgo | Medida | Módulo | Nivel residual |
|---|---|---|---|
| R1 | Revocar el acceso directo; la agencia solo recibe segmentos por la pasarela | Pasarela | Bajo |
| R2 | Filtro de consentimiento expreso; categoría terapéutica eliminada del CRM | Pasarela, Mapa vivo | Bajo |
| R3 | k-anonimato (k = 5) con generalización y supresión; seudónimo distinto por campaña | Pasarela | Bajo |
| R4 | Cláusulas tipo con el proveedor del CRM; el CRM recibe un ID seudónimo, no el RUT | Pasarela, Legal | Bajo |
| R5 | SSO + MFA, roles, revisión trimestral, tokenización de datos de salud | Identidad, Cifrado | Bajo |
| R6 | Plazo: cuenta activa + 1 año; supresión automática | Mapa vivo | Bajo |

## 5. Conclusión

El tratamiento **puede continuar** solo si se implementan las medidas de R1 y R2 antes de cualquier campaña basada en salud (Fase 1 del plan). La finalidad (c) queda **suspendida** hasta que el gestor de consentimientos y la pasarela estén operativos. Revisión de esta EIPD: anual o ante cualquier cambio del tratamiento.

**Firmas:** DPO · Gerente de Marketing · CISO
