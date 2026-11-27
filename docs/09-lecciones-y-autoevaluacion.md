# 09 · Lecciones aprendidas y autoevaluación

## Lecciones aprendidas

1. **Primero la visibilidad, después las herramientas.** El hallazgo raíz era no saber qué datos había. Sin inventario no se puede cifrar, restringir ni notificar; por eso el mapa vivo es el primer paso del plan.
2. **La ley cambia mientras uno trabaja.** La Ley 21.855 postergó la Ley 21.719 una semana antes de la entrega. Un plan que depende de una sola fecha es frágil; uno basado en el riesgo sigue siendo válido. También aprendimos a verificar siempre en fuentes oficiales.
3. **Traducir la ley a controles exige precisión.** «Sin dilaciones indebidas» no es un plazo; 3 horas sí lo es. Tuvimos que distinguir entre plazos legales y metas internas, y dejarlo explícito.
4. **Mostrar convence más que explicar.** La primera versión de la demo era técnica y enredada para un cliente. La rehicimos como un recorrido de 5 preguntas simples, y dejamos el detalle técnico para la presentación y los documentos.
5. **Una demo robusta vale más que una demo «real» frágil.** Recortamos la prueba con Keycloak y Wazuh en contenedores: era arriesgada para presentar y no aportaba al cliente. Fuimos transparentes sobre qué es real y qué es simulado.
6. **El argumento económico pesa en el Directorio.** La pieza que resuelve el hallazgo más grave (la pasarela) es la más barata, y el costo del primer año equivale al 18 % de una sola multa gravísima.
7. **Ordenar el trabajo en un repositorio facilita trabajar en equipo.** Documentar decisiones, alcance y recortes evitó retrabajo y dejó trazabilidad de cada cambio.

## Autoevaluación frente a la rúbrica

| Requisito | Estado | Evidencia |
|---|---|---|
| Definición de roles (Líder de Proyecto, Asesor Técnico, Asesor Financiero) | ✅ Cumplido | `docs/00-equipo-y-roles.md`, diapositiva 2 |
| Propuesta Técnica (PT) en español | ✅ Cumplido | `docs/01` a `docs/06` |
| Propuesta Financiera (PF) en español | ✅ Cumplido, con estimaciones referenciales | `docs/07-propuesta-financiera.md`, `docs/modelo_economico.py` |
| Implementación de la solución técnica (I) | ✅ Cumplido como prototipo | `demo/` y `kit/` |
| 1 · Miembros del equipo y roles | ✅ | Diapositiva 2 |
| 2 · Resumen: problema, dolores, visión de éxito, entregables | ✅ | Diapositivas 3 y 4 |
| 3 · Enfoque e implementación técnica | ✅ | Diapositivas 5 a 11 |
| 4 · Análisis económico | ✅ | Diapositiva 12 |
| 5 · Recomendaciones futuras | ✅ | Diapositiva 13, `docs/08` |
| 6 · Lecciones aprendidas | ✅ | Diapositiva 14, este documento |
| Presentación de 10 minutos | ✅ | ≈ 9 min 25 s, repartidos casi en partes iguales |

### Qué hicimos bien

- Convertimos cada requisito legal en un control concreto, con un indicador medible por hallazgo.
- Entregamos algo que el cliente puede ver funcionando, y no solo documentos.
- Incorporamos un cambio legal de última hora (Ley 21.855) en todo el material.

### Qué mejoraríamos

- **Verificación legal:** los plazos y las vigencias están contrastados con fuentes oficiales; la numeración de algunos artículos proviene de fuentes secundarias.
- **Costos:** son estimaciones; faltan cotizaciones reales.
- **Supuestos del caso:** la calificación ante la ANCI, el número de sucursales y el proveedor cloud son supuestos que habría que confirmar con el cliente.
- **Alcance del prototipo:** el portal ARCOP y el gestor de consentimientos quedaron fuera.

### Nota sugerida (a confirmar por el equipo)

**6,3 de 7.** El proyecto cumple todos los entregables de la rúbrica con una solución completa y demostrable; descontamos por las estimaciones económicas sin cotizar y por la verificación legal parcial.
