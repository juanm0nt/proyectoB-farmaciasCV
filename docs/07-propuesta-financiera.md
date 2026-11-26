# 07 · Propuesta Financiera (PF) y análisis económico

> **Estimaciones referenciales** para un proyecto académico. Los montos están en pesos chilenos (CLP), sin IVA, y se basan en los supuestos de cada tabla. Antes de una decisión real deben reemplazarse por cotizaciones de al menos tres proveedores. Todas las cifras salen de `docs/modelo_economico.py`: si cambias un supuesto ahí, el script recalcula todo.

## Parámetros

| Parámetro | Valor | Fuente |
|---|---|---|
| UTM (noviembre de 2026) | $72.440 | SII / Banco Central |
| Dólar | $1.000 (redondeado; el observado rondó $1.000 a mediados de noviembre de 2026) | Banco Central |
| Costo promedio de una filtración de datos en América Latina | US$4,65 millones | IBM, *Cost of a Data Breach* 2026 |
| Costo con IA y automatización en seguridad vs. sin ellas | US$4,04 M vs. US$5,64 M (−28 %) | IBM, *Cost of a Data Breach* 2026 |
| Tamaño supuesto de la empresa | ~48 sucursales, ~600 trabajadores, ~80 cuentas externas o administrativas | Supuesto del caso |

## 1. Inversión inicial (implementación de 11 meses)

| Rubro | Supuesto | Monto |
|---|---|---|
| Consultoría de implementación | 1.800 horas × $40.000 (mapa vivo, identidad, pasarela, cifrado, segmentación, torre de control) | $72,0 M |
| Licencias del año 1 | PAM $8 M · ZTNA 80 cuentas × US$8/mes · KMS $3 M. Identidad con Keycloak (código abierto) y SIEM con Wazuh (código abierto): sin licencia | $18,7 M |
| SOC externo 24/7 | Desde el mes 3: 9 meses × $3,5 M | $31,5 M |
| Capacitación | 600 personas × $15.000 | $9,0 M |
| Legal | Contratos de mandato, políticas, EIPD | $12,0 M |
| Pentest y auditoría externa de cierre | $8 M + $15 M | $23,0 M |
| **Subtotal** | | **$166,2 M** |
| Contingencia | 10 % | $16,6 M |
| **Inversión total** | | **$182,8 M** |

## 2. Costos de personas y recurrentes

| Rubro | Supuesto | Monto anual |
|---|---|---|
| CISO (Encargado de Ciberseguridad) | 1 jornada, $4,5 M/mes | $54,0 M |
| DPO (Delegado de Protección de Datos) | Media jornada, $1,5 M/mes | $18,0 M |
| **Personas** | | **$72,0 M** |
| SOC externo 24/7 | 12 × $3,5 M | $42,0 M |
| Licencias | PAM, ZTNA, KMS | $18,7 M |
| Capacitación anual y simulacros | | $6,0 M |
| Pentest anual | | $8,0 M |
| **Recurrente (año 2 en adelante)** | | **$74,7 M** |

| | Año 1 | Año 2 en adelante |
|---|---|---|
| **Costo total del programa** | **$254,8 M** (inversión + personas) | **$146,7 M** (recurrente + personas) |

## 3. Lo que está en juego: multas

| Infracción | Tope | En pesos |
|---|---|---|
| Ley 21.719 · leve | 5.000 UTM | $362,2 M |
| Ley 21.719 · grave | 10.000 UTM | $724,4 M |
| Ley 21.719 · gravísima | 20.000 UTM | $1.448,8 M |
| Ley 21.663 · gravísima (servicio esencial) | 20.000 UTM | $1.448,8 M |
| Ley 21.663 · gravísima (OIV) | 40.000 UTM | $2.897,6 M |

**El costo del primer año del programa equivale al 18 % de una sola multa gravísima.** En reincidencia, la Ley 21.719 permite multas de hasta el triple, o del 2 % al 4 % de los ingresos anuales.

## 4. Retorno: reducción del riesgo

Se usa la pérdida anual esperada (ALE = probabilidad × impacto) de un incidente grave con datos de salud.

| Supuesto | Sin el programa | Con el programa |
|---|---|---|
| Costo del incidente (empresa mediana: un tercio del promedio regional de IBM) | $1.550 M | $1.116 M (−28 %, según IBM) |
| Multa probable | Grave: $724,4 M | Leve con atenuante del modelo de prevención: $362,2 M |
| **Impacto por incidente** | **$2.274,4 M** | **$1.478,2 M** |
| Probabilidad anual de un incidente grave | 25 % (red plana, terceros sin control, sin monitoreo) | 8 % |
| **Pérdida anual esperada** | **$568,6 M** | **$118,3 M** |

**Reducción del riesgo: $450,3 M al año.**

| Indicador | Resultado |
|---|---|
| Retorno sobre la inversión en seguridad (ROSI), año 1 | **77 %** |
| ROSI, año 2 en adelante | **207 %** |
| Recuperación de la inversión | **≈ 7 meses** |
| Valor actual neto a 3 años (tasa 10 %) | **$656,9 M** |

### Sensibilidad

La cifra más incierta es la probabilidad de un incidente grave. Con el programa se supone que baja al 32 % de su valor original.

| Probabilidad anual sin programa | Reducción del riesgo | ROSI año 1 | ROSI año 2+ |
|---|---|---|---|
| 10 % | $180,1 M | −29 % | 23 % |
| 15 % | $270,2 M | 6 % | 84 % |
| **25 % (base)** | **$450,3 M** | **77 %** | **207 %** |
| 40 % | $720,6 M | 183 % | 391 % |

**Punto de equilibrio:** el programa se paga solo en el año 1 si la probabilidad anual de un incidente grave supera el **14 %**, y desde el año 2 si supera el **8 %**.

## 5. Beneficios no cuantificados

- **Marketing sigue funcionando**: la pasarela permite campañas a los clientes que dieron su permiso, en vez de cortar el canal.
- **Reputación**: los datos de salud son los que más confianza exigen; una filtración afecta a toda la cadena.
- **Levantar el congelamiento de desarrollos**: el Directorio puede reactivar los proyectos comerciales con privacidad desde el diseño.
- **Atenuante**: un modelo de prevención certificado reduce las sanciones (Ley 21.719).

## 6. Costo relativo por módulo

| Módulo | Costo relativo | Principal componente de costo |
|---|---|---|
| Pasarela para terceros | **Bajo** | Desarrollo de una API (horas de consultoría) |
| Mapa vivo de datos | Bajo–medio | Configuración del descubrimiento |
| Segmentación por zonas | Bajo–medio | Reglas en firewalls existentes + ZTNA |
| Identidad única | Medio | PAM y migración de cuentas |
| Cifrado y tokenización | Medio | KMS e integración en la capa de datos |
| Torre de control | Medio–alto | SOC externo 24/7 |

**La pieza que resuelve el hallazgo más grave (H1) es la más barata.**

## 7. Recomendación financiera

Aprobar la inversión de **$182,8 M** más **$72 M** anuales en personas, con dos condiciones: (1) cotizar con tres proveedores antes del mes 1 y (2) revisar el modelo con los primeros datos reales del mapa vivo y del SOC al mes 4. El programa conviene incluso en un escenario prudente (probabilidad del 15 %), y su costo anual es una fracción de una sola multa grave.

## Fuentes

- [UTM 2026 · SII](https://www.sii.cl/valores_y_fechas/utm/utm2026.htm) · [Valor UTM noviembre 2026](https://www.calcular.cl/valor-utm-2026)
- [Dólar observado, noviembre 2026 (Redimin)](https://www.redimin.cl/dolar-escala-a-1-015-95-en-chile-y-alcanza-su-mayor-nivel-desde-enero-de-2025)
- [IBM Cost of a Data Breach 2026, América Latina (Mercado)](https://mercado.com.ar/tecnologia/ibm-midio-en-america-latina-ataques-con-ia-y-costos-de-filtraciones-de-datos) · [Gestión](https://gestion.pe/tecnologia/estudio-de-ibm-uno-de-cada-cinco-ataques-maliciosos-son-habilitados-por-ia-en-america-latina-noticia/)
- Multas: Ley 21.719 (arts. 34–35) y Ley 21.663 (art. 40); ver `docs/03-matriz-ley-control.md`.
