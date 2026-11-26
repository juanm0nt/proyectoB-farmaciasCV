# 05 · Gobierno, costos y riesgos del plan

## Comité de Privacidad y Ciberseguridad

Sesiona **quincenalmente** en las fases 1 y 2 y **mensualmente** en la fase 3.

| Rol | Responsabilidad | Enlace externo |
|---|---|---|
| Directorio | Presupuesto, apetito de riesgo, decisión de levantar el congelamiento de desarrollos | — |
| CISO (Encargado de Ciberseguridad) | Capa de Confianza, SGSI, líder de incidentes | ANCI / CSIRT Nacional |
| DPO (Delegado de Protección de Datos) | RAT, EIPD, ARCOP, consentimientos, riesgo a titulares | Agencia de Protección de Datos |
| TI / Arquitectura | IAM, cifrado, segmentación, pasarela | Proveedores tecnológicos |
| Legal | Contratos de mandato, transferencias, comunicaciones regulatorias | Reguladores |
| Comunicaciones | Avisos a clientes y prensa en incidentes | Medios |
| Dueños de proceso | Validan el inventario y aplican los cambios en su área | — |

### Matriz RACI (actividades clave)

| Actividad | Directorio | CISO | DPO | TI | Legal | Dueños |
|---|---|---|---|---|---|---|
| Aprobar plan y presupuesto | **A** | R | R | C | C | I |
| Mantener el RAT | I | C | **A** | R | C | R |
| Gestionar accesos (IAM) | I | **A** | C | R | — | C |
| Operar la pasarela | I | A | **C** | R | C | I |
| Responder un incidente | I | **A/R** | R | R | R | I |
| Responder solicitudes ARCOP | — | I | **A/R** | C | C | C |
| Contratos con proveedores | I | C | C | — | **A/R** | C |

R = responsable · A = aprueba · C = consultado · I = informado

## Costo relativo por módulo

Los montos estimados en pesos, el retorno y la sensibilidad están en la Propuesta Financiera (`docs/07-propuesta-financiera.md`).

| Módulo | Costo relativo | Opción abierta | Opción comercial / cloud |
|---|---|---|---|
| Mapa vivo de datos | Bajo–medio | Scripts propios de descubrimiento | Herramienta DSPM / catálogo de datos |
| Identidad única | Medio | Keycloak | IdP comercial con MFA y PAM |
| Pasarela para terceros | **Bajo** | API propia + gateway | Sala limpia de datos |
| Cifrado y tokenización | Medio | HashiCorp Vault | KMS nativo del proveedor cloud |
| Segmentación por zonas | Bajo–medio | Firewall / VLAN existentes | Microsegmentación + ZTNA |
| Torre de control | Medio–alto | Wazuh (SIEM + EDR) | SIEM cloud + SOC externo 24/7 |

La pieza de mayor impacto (la pasarela, que resuelve H1) es también la de menor costo.

## Riesgos del plan

| Riesgo | Respuesta |
|---|---|
| Marketing resiste perder el acceso directo | La pasarela entrega segmentos útiles; decide el Directorio con la EIPD |
| Sistemas heredados sin soporte de SSO o cifrado | Proxy de acceso y tokenización en la capa de datos |
| La Agencia de Datos aún no publica instrucciones | Usar el RGPD y la ISO 27701 como referencia |
| La postergación de la 21.719 relaja la urgencia interna | Mantener el calendario: la 21.663 ya rige y el riesgo de incidente no se posterga |
| Pocos clientes dan consentimiento para marketing con datos de salud | Campañas de marketing general sin datos de salud; los segmentos de salud solo con consentimiento |
| Dependencia de un proveedor de SOC | Contrato con SLA y ejercicios conjuntos; playbook propio |
