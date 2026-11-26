# 06 · Alcance del prototipo y registro de decisiones

## Qué es real, qué es simulado y qué quedó fuera

La demo está escrita para un cliente sin conocimientos técnicos: no muestra esta clasificación en pantalla. El detalle técnico vive en estos documentos y en la presentación.

### Real (se ejecuta en el navegador)

| Pieza | Dónde |
|---|---|
| Seudonimización HMAC-SHA256 por campaña | `demo/src/lib/cripto.js` |
| Tokenización AES-256-GCM, destokenización por rol y rotación de llave | `demo/src/lib/cripto.js` |
| Bitácora de auditoría con hash SHA-256 encadenado | `demo/src/lib/cripto.js` |
| Filtro de consentimiento y k-anonimato (k = 5) con generalización | `demo/src/modulos/Pasarela.jsx` |
| Clasificador de campos en 4 niveles | `demo/src/lib/clasificador.js` |
| Generación del inventario de datos en CSV (el RAT completo está en `kit/rat.csv`) | `demo/src/modulos/MapaVivo.jsx` |
| Enmascaramiento de la ficha de cliente según rol | `demo/src/lib/roles.js` |
| Cálculo de plazos del doble reloj y aviso al cliente | `demo/src/modulos/TorreControl.jsx` |

### Simulado (representado con datos ficticios)

- Conectores a los sistemas (los registros de muestra están en JSON).
- Proveedor de identidad: SSO, MFA y PAM.
- ZTNA y autenticación de proveedores.
- SIEM / EDR y los eventos del incidente.
- Envío real de reportes a la ANCI y a la Agencia.
- Avance del plan mes a mes en el panel.

### Eliminado del alcance (con motivo)

| Pieza | Motivo |
|---|---|
| Prueba de concepto con Keycloak + Wazuh en contenedores | Frágil para una demostración y poco legible para un público no técnico; no cabía en el plazo |
| Backend y base de datos reales | La demo es estática y se ejecuta localmente, para que nada dependa de un servidor el día de la presentación |
| Portal ARCOP funcional | Se documenta el procedimiento (`kit/procedimiento-arcop.md`); la pantalla quedó fuera por tiempo |
| Interfaz del gestor de consentimientos | La demo usa el consentimiento como dato; el diseño queda en la propuesta |
| Cotizaciones reales de proveedores | Se usan estimaciones referenciales con supuestos explícitos (`docs/07`) |

## Registro de decisiones

| Decisión | Motivo |
|---|---|
| Capa superpuesta en vez de rediseño | Menor intervención, llega a tiempo, escalable |
| Pasarela para terceros como pieza central | Resuelve H1, el hallazgo más grave, sin frenar al negocio |
| Diseñar como servicio esencial (21.663) | Prudente y de bajo costo extra si la ANCI califica a la empresa |
| Meta interna de 72 h para la Agencia de Datos | La ley no fija horas («sin dilaciones indebidas») |
| Plazos en meses relativos | Proyecto teórico; no se fijan fechas reales |
| Mantener el plan pese a la Ley 21.855 | La 21.663 ya rige; el plan de 11 meses termina antes del 15-oct-2027 |
| Demo estática con datos ficticios, ejecutada localmente | Robustez en la presentación; ningún dato real; sin publicación en línea |
| Demo en lenguaje simple; el detalle técnico en docs/ y la presentación | El cliente no necesita conocer las tecnologías para entender el valor |
| Entregable = demo + propuesta + kit | El cliente ve el sistema, entiende el plan y se lleva herramientas listas para usar |
