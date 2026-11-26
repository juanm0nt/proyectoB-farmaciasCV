# 03 · Marco legal y matriz ley → control

> Números de artículo tomados de fuentes secundarias revisadas en octubre–noviembre de 2026. Antes de usarlos en un contexto real, deben contrastarse con el texto oficial en [BCN](https://www.bcn.cl/leychile).

## Calendario legal (actualizado al 26-nov-2026)

| Norma | Estado | Consecuencia para el plan |
|---|---|---|
| **Ley 21.663** · Marco de Ciberseguridad | **Vigente.** Reglamento de reporte de incidentes (DS 295/2024) publicado el 1-mar-2025. | El protocolo de incidentes es urgente: el riesgo de un ataque no se posterga. |
| **Ley 21.719** · Protección de Datos Personales | Publicada el 13-dic-2024. **La Ley 21.855 (D.O. 23-nov-2026) posterga su entrada en vigencia al 15 de octubre de 2027.** | El plan de 11 meses, si parte en diciembre de 2026, termina antes de la nueva fecha. La postergación no reduce exigencias. |

La Ley 21.855 también amplía de 3 a 5 los integrantes del consejo directivo de la Agencia de Protección de Datos Personales.

## Supuestos

- **21.719: aplica con certeza.** La farmacia trata datos de salud (datos sensibles).
- **21.663: depende de la calificación de la ANCI.** El plan se diseña como si la empresa fuera **prestador de servicio esencial** (la distribución de medicamentos se vincula con la salud). Es prudente y de bajo costo adicional. Si la ANCI la calificara como **OIV**, cambian plazos (segundo informe en 24 h y plan de acción en 7 días) y se suman deberes (SGSI continuo, delegado de ciberseguridad, ejercicios).

## Obligaciones principales

### Ley 21.719

- **Bases de licitud** (arts. 12–13) y **consentimiento expreso** para datos sensibles, incluidos los de salud (art. 16).
- **Derechos ARCOP** (art. 4): acceso, rectificación, supresión, oposición, portabilidad y bloqueo. Respuesta en **30 días corridos**, prorrogable una vez (art. 11).
- **Deber de información** (art. 14 ter) y **deber de seguridad** (art. 14 quinquies).
- **Reporte de vulneraciones** (art. 14 sexies): a la Agencia «sin dilaciones indebidas»; con datos sensibles, también a los titulares. **La ley no fija horas**; el plan usa una meta interna de 72 h.
- **Evaluación de impacto (EIPD)** en tratamientos de alto riesgo (art. 15 ter).
- **Transferencias internacionales** (arts. 27–28).
- **Delegado (DPO) y modelo de prevención** (arts. 49–50): voluntarios; el modelo certificado opera como atenuante.
- **Multas** (arts. 34–35): leves hasta 5.000 UTM; graves hasta 10.000 UTM; gravísimas hasta 20.000 UTM. En reincidencia, hasta el triple, o 2 % / 4 % de los ingresos anuales en empresas que no son de menor tamaño.

### Ley 21.663

- **Deberes generales** (art. 7): medidas permanentes para prevenir, reportar y resolver incidentes.
- **Deberes de OIV** (art. 8): SGSI, planes de continuidad, ejercicios, delegado de ciberseguridad.
- **Reporte al CSIRT Nacional** (art. 9 y DS 295/2024): alerta temprana en **3 h**; segundo informe en **72 h** (24 h si es OIV); plan de acción en 7 días (OIV); informe final en **15 días** desde la alerta temprana.
- **Multas** (art. 40): leves hasta 5.000 UTM (10.000 si es OIV); graves hasta 10.000 (20.000 OIV); gravísimas hasta 20.000 (40.000 OIV).

## Matriz ley → control

| Requisito legal | Norma | Control técnico / operacional | Módulo | Evidencia |
|---|---|---|---|---|
| Base de licitud por tratamiento | 21.719 arts. 12–13 | RAT con base legal por tratamiento | Mapa vivo | RAT aprobado (`kit/rat.csv`) |
| Consentimiento expreso para salud | 21.719 art. 16 | Gestor de consentimientos (web, app, POS); consentimiento separado para marketing; filtro en la pasarela | Pasarela | Registro de consentimientos |
| Derechos ARCOP en 30 días | 21.719 arts. 4 y 11 | Portal de autoservicio con verificación de identidad y control de plazo | Gobierno | Bitácora de solicitudes |
| Política de privacidad | 21.719 art. 14 ter | Política en capas en web, app y sucursal | Gobierno | Versión publicada |
| Seguridad proporcional | 21.719 art. 14 quinquies; 21.663 art. 7 | Cifrado, tokenización, SSO + MFA, segmentación, respaldos inmutables | Identidad, Cifrado, Zonas | Reportes de configuración |
| Reporte de vulneraciones | 21.719 art. 14 sexies; 21.663 art. 9 | Protocolo de doble reloj con plantillas preaprobadas | Torre de control | Registro con sellos de tiempo |
| Evaluación de impacto | 21.719 art. 15 ter | EIPD de fidelización, perfilamiento y receta electrónica | Gobierno | EIPD aprobadas (`kit/eipd-fidelizacion.md`) |
| Encargados y transferencias | 21.719 arts. 27–28 | Contratos de mandato (DPA), cláusulas tipo, terceros solo vía pasarela | Pasarela | Contratos y fichas |
| Conservación y supresión | 21.719 (proporcionalidad) | Tabla de conservación + supresión automática | Mapa vivo | Reporte de supresión |
| SGSI y riesgos | 21.663 arts. 7–8 | SGSI basado en ISO 27001; matriz de riesgos viva | Torre + Gobierno | Actas de revisión |
| Continuidad | 21.663 art. 8 | BCP/DRP, respaldos 3-2-1 con copia inmutable, pruebas de restauración | Torre de control | Informe de pruebas |
| Roles | 21.719 art. 50; 21.663 | DPO y Encargado de Ciberseguridad (CISO) | Gobierno | Nombramientos |

## Fuentes

- [Ley 21.663 en BCN](https://www.bcn.cl/leychile/navegar?idNorma=1202434) · [ANCI · Ley Marco](https://anci.gob.cl/normativa/ley-marco-ciberseguridad/)
- [Ley 21.719 en BCN](https://www.bcn.cl/leychile/navegar?idNorma=1209272)
- Ley 21.855 (postergación): [leydedatos.com](https://www.leydedatos.com/ley-21-719/) · [Ingfiac](https://ingfiac.cl/blog/ley-21855-postergacion-publicada.html)
- DS 295/2024 (plazos de reporte): [Cariola](https://www.cariola.cl/app/uploads/2025/03/Alerta-Legal_04.03.2025.pdf) · [Presentación ANCI](https://anci.gob.cl/documents/4692/PPT_Presentacion_SE_y_OIV_VF.pdf)
- [Doble notificación 21.663 / 21.719 (Prey)](https://preyproject.com/es/blog/doble-notificacion-incidente-ley-21663-ley-21719)
- Marcos de referencia: NIST CSF 2.0 · ISO/IEC 27001 · ISO/IEC 27701 · RGPD (guía interpretativa)
