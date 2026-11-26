# 01 · Diagnóstico

> Caso académico «CruzVerde» (Proyecto B). La empresa y los datos son un caso de estudio; los plazos del plan son referenciales.

## El caso

Cadena de farmacias chilena de tamaño medio, con fuerte presencia en el sur del país y un e-commerce que creció explosivamente en tres años. El crecimiento tecnológico fue rápido y desordenado: aplicaciones web, apps móviles, bases de clientes con historiales médicos y de compras, facturación y múltiples proveedores externos conectados.

Una auditoría externa concluyó que la farmacia **«no sabe lo que tiene»**:

- No hay inventario de qué datos personales posee.
- No se sabe en qué servidores (locales o cloud) están.
- No se sabe qué empleados acceden a ellos.
- No se sabe cuánto tiempo se conservan.
- **Proveedores externos de marketing tienen acceso casi irrestricto a la base de compras de medicamentos.**

El Directorio congeló los nuevos desarrollos de software comercial y pidió un plan integral que convierta los requisitos legales en **controles técnicos y operacionales reales**.

## Las 8 brechas

| # | Hallazgo | Obligación afectada | Prioridad | Módulo que la resuelve |
|---|---|---|---|---|
| H1 | Marketing con acceso casi irrestricto a compras de medicamentos | Licitud y consentimiento expreso para datos sensibles; deber de seguridad (21.719) | **Crítica** | Pasarela para terceros |
| H2 | Sin inventario de datos ni de su ubicación (local / cloud) | Registro de tratamientos y deber de seguridad (21.719) | **Crítica** | Mapa vivo de datos |
| H3 | No se sabe qué empleados acceden a qué datos | Mínimo privilegio y control de acceso (21.719 y 21.663) | Alta | Identidad única |
| H4 | Sin plazos de conservación | Proporcionalidad y supresión (21.719) | Alta | Mapa vivo + tabla de conservación |
| H5 | Sin protocolo de incidentes con plazos | Alerta a la ANCI y reporte a la Agencia de Datos | Alta | Torre de control (doble reloj) |
| H6 | Infraestructura fragmentada, sin visión de riesgos | SGSI y gestión de riesgos (21.663) | Media-alta | Segmentación por zonas + SGSI |
| H7 | Proveedores conectados sin gobierno | Contratos de mandato y transferencias (21.719) | Media-alta | Pasarela + ZTNA + contratos |
| H8 | Sin canal para derechos ARCOP | Respuesta en 30 días (21.719) | Media | Portal ARCOP (procedimiento en el kit) |

**Brecha raíz: visibilidad.** Sin inventario no se puede cifrar, restringir accesos, notificar incidentes ni responder a los titulares. Por eso el primer módulo del recorrido es el Mapa vivo de datos.

## Lo que encontró el descubrimiento de la demo

Al ejecutar el Mapa vivo sobre los 10 sistemas ficticios del caso:

- **9 de 10** sistemas contienen datos clasificados como *Sensible-Salud*, incluidos el POS, el CRM de fidelización, una planilla compartida con la agencia y los respaldos.
- **5** sistemas alojan datos fuera de Chile (Brasil y EE.UU.), lo que implica transferencias internacionales.
- **8** sistemas no tienen plazo de conservación definido.
- Los respaldos nocturnos de la base de compras **no están cifrados**.

Estos resultados son ilustrativos (datos ficticios), pero muestran el tipo de hallazgo que produce el módulo en una empresa real.
