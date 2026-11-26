# Guion · Presentación final (≈ 7 min 30 s)

**Deck:** artifact «Capa de Confianza · Presentación final Proyecto B» (12 diapositivas, notas del orador incluidas).
**Demo:** https://juanm0nt.github.io/proyectoB-farmaciasCV/ · **Respaldo:** capturas en `presentacion/respaldo/`.
**Reparto:** Juan, diapositivas 1–6 · Joan, diapositivas 7–12.

| # | Diapositiva | Quién | Tiempo | Idea clave |
|---|---|---|---|---|
| 1 | Portada | Juan | 0:15 | Hoy mostramos el sistema funcionando |
| 2 | El problema | Juan | 0:45 | «No sabe lo que tiene» + Ley 21.855: el plazo se corre, las exigencias no; la 21.663 ya rige |
| 3 | Qué construimos | Juan | 0:30 | Demo + propuesta + kit, en un repositorio |
| 4 | La solución | Juan | 0:30 | Capa de 6 módulos; nada se migra |
| 5 | Mapa vivo | Juan | 0:40 | 9 de 10 sistemas con datos de salud; el RAT se genera solo |
| 6 | Pasarela | Juan | 1:00 | 204 identificables → 75 seudónimos con consentimiento. **Momento para la demo en vivo** |
| 7 | Identidad + cifrado | Joan | 0:35 | El cajero no ve diagnósticos; destokenizar le es denegado |
| 8 | Torre de control | Joan | 1:00 | Sin protocolo: 6 fuera de plazo · con la capa: alerta en 1 h 30 min |
| 9 | Panel | Joan | 0:30 | 8/8 hallazgos cerrados al mes 11 |
| 10 | Real / simulado / recortado | Joan | 0:50 | Transparencia técnica |
| 11 | Kit | Joan | 0:40 | Listo para usar; la pasarela es la pieza más barata |
| 12 | Cierre | Joan | 0:15 | Proteger los datos de salud sin detener la farmacia |

**Si sobra tiempo (hasta 10 min):** en la diapositiva 6 cambiar a la demo y presionar «Solicitar segmento»; en la 8, presionar «▶ Simular ransomware» a velocidad «1 día/s» (tarda unos 17 s).

## Lista de verificación antes de presentar

- [ ] GitHub Pages activo y la demo abre en el computador de la sala
- [ ] Demo abierta en una pestaña, en la pantalla de inicio, con zoom del navegador al 100 %
- [ ] Deck abierto en modo presentación
- [ ] Capturas de respaldo a mano por si falla internet
- [ ] Dos ensayos cronometrados

## Preguntas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿La ley no se postergó? | Sí, la Ley 21.855 la mueve al 15-oct-2027. La 21.663 ya rige y el plan de 11 meses termina antes. Postergar el plazo no reduce las exigencias. |
| ¿Qué parte es real? | La criptografía (HMAC, AES-GCM, SHA-256), el consentimiento y el k-anonimato, el clasificador y los plazos. Lo simulado son herramientas comerciales (IdP, SIEM, ZTNA). |
| ¿Por qué no Keycloak y Wazuh de verdad? | Una demo en vivo con contenedores es frágil y poco legible para el cliente. Están propuestos como opción de producción. |
| ¿Y si la ANCI la califica como OIV? | El segundo informe pasa de 72 h a 24 h y se agrega un plan de acción a 7 días. La demo tiene el interruptor «OIV». |
| ¿Cuánto cuesta? | Se entrega costo relativo por módulo; los montos requieren cotizaciones. La pasarela, que resuelve H1, es lo más barato. |
| ¿Qué pasa si pocos clientes consienten? | Marketing general sigue sin datos de salud; los segmentos de salud solo con consentimiento expreso. |
| ¿Por qué k = 5? | Es un umbral habitual para evitar la reidentificación en grupos pequeños; es configurable. |
