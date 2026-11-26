# 04 · Hoja de ruta e indicadores

Plazos **referenciales** de una implementación teórica de 11 meses, en meses relativos (el proyecto es académico).

| Fase | Plazo | Contenido | Compuerta |
|---|---|---|---|
| **1 · Contener** | Mes 1 | Inventario inicial, mapa de accesos, matriz ley → control, elección de herramientas y 6 acciones de contención | Contención hecha y protocolo de doble reloj aprobado |
| **2 · Proteger** | Meses 2–5 | SSO + MFA, pasarela y ZTNA, cifrado y tokenización, SIEM, portal ARCOP, EIPD, capacitación, primer simulacro | Datos de salud 100 % protegidos; 0 accesos directos de proveedores |
| **3 · Demostrar** | Meses 6–11 | SGSI formal, modelo de prevención, segmentación completa, pentest, simulacros, gestión continua de proveedores, privacidad por diseño | Auditoría externa sin hallazgos críticos |

**Calendario legal:** si el plan parte en diciembre de 2026, el mes 11 termina antes del 15 de octubre de 2027 (entrada en vigencia de la Ley 21.719 según la Ley 21.855). La Ley 21.663 ya rige, por eso la Fase 1 incluye el protocolo de incidentes.

## 6 acciones de contención (Fase 1)

1. Revocar el acceso directo de marketing; reemplazarlo por un extracto seudonimizado temporal.
2. MFA obligatorio en cuentas administrativas, correo y accesos remotos.
3. Publicar la política de privacidad actualizada y habilitar el canal ARCOP.
4. Aprobar el protocolo de doble reloj y nombrar el comité de crisis.
5. Designar CISO y DPO (interinos si es necesario).
6. Congelar los envíos de datos de salud a proveedores sin contrato de mandato.

## Indicadores de cumplimiento (al cierre)

| Indicador | Meta | Hallazgo |
|---|---|---|
| Sistemas con datos personales en el RAT | 100 % | H2 |
| Datos de salud tokenizados o cifrados | 100 % | H1, H6 |
| Usuarios con SSO + MFA | 100 % | H3 |
| Proveedores con acceso directo a bases | 0 | H1, H7 |
| Proveedores con contrato de mandato | 100 % | H7 |
| Sistemas con plazo de conservación aplicado | 100 % | H4 |
| Solicitudes ARCOP respondidas en 30 días | ≥ 98 % | H8 |
| Alerta temprana en 3 h en simulacros | 100 % | H5 |
| Revisiones de acceso trimestrales | 4 de 4 al año | H3 |
| Pruebas de restauración exitosas | 2 al año | H6 |
| Personal capacitado en su rol | ≥ 95 % | Todos |

El **Panel de cumplimiento** de la demo muestra la evolución simulada de estos indicadores mes a mes.

## Trazabilidad hallazgo → control → indicador

| Hallazgo | Control | Indicador | Cierre previsto |
|---|---|---|---|
| H1 | Pasarela + consentimiento expreso | 0 proveedores con acceso directo | Mes 3 |
| H2 | Mapa vivo + RAT | 100 % de sistemas en el RAT | Mes 3 |
| H3 | SSO + MFA, roles, PAM, revisión trimestral | 100 % SSO + MFA; 4 de 4 revisiones | Mes 4 |
| H4 | Tabla de conservación + supresión automática | 100 % de sistemas con plazo aplicado | Mes 6 |
| H5 | Protocolo de doble reloj + SIEM/EDR | Alerta en 3 h en el 100 % de los simulacros | Mes 4 |
| H6 | Segmentación en 5 zonas + SGSI | Auditoría sin hallazgos críticos | Mes 11 |
| H7 | Contratos de mandato, ZTNA, pasarela | 100 % de proveedores con contrato | Mes 5 |
| H8 | Portal ARCOP | ≥ 98 % respondidas en 30 días | Mes 4 |
