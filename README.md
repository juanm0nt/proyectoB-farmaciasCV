# Capa de Confianza · Proyecto B (caso CruzVerde)

**Programa de cumplimiento de datos personales y ciberseguridad para una cadena de farmacias**: cómo proteger los datos de salud de los clientes sin rehacer los sistemas existentes.

> Proyecto académico. «CruzVerde» es el caso de estudio entregado por el curso; **todos los datos son ficticios** y el proyecto no tiene relación con ninguna empresa real. Los plazos del plan son referenciales.

## Equipo

| Integrante | Rol |
|---|---|
| **Juan Monteverde** | Líder de Proyecto y Asesor Técnico |
| **Joan Farfan** | Asesor Financiero |

El rol financiero está separado del técnico para evitar un conflicto de interés: quien diseña la solución no evalúa si conviene. Detalle en [`docs/00-equipo-y-roles.md`](docs/00-equipo-y-roles.md).

---

## El problema

Una auditoría externa concluyó que la farmacia «no sabe lo que tiene»: no hay inventario de datos personales ni de su ubicación, no se sabe quién accede ni cuánto tiempo se conservan, y **proveedores de marketing tienen acceso casi irrestricto a las compras de medicamentos de los clientes**. Se identificaron 8 brechas (H1–H8).

Marco legal:
- **Ley 21.663** (Marco de Ciberseguridad): **vigente**. Alerta temprana a la ANCI en 3 horas.
- **Ley 21.719** (Protección de Datos Personales): entra en vigencia el **15 de octubre de 2027** (postergada por la Ley 21.855, publicada el 23-nov-2026).

## La solución

Una **capa delgada de seis módulos** por la que pasa todo acceso a datos. Ningún sistema se migra ni se reescribe.

| Módulo | Qué hace | Hallazgos |
|---|---|---|
| Mapa vivo de datos | Descubre y clasifica datos en 4 niveles; genera el RAT | H2, H4 |
| Identidad única | SSO + MFA, roles por función, revisión de accesos | H3 |
| Pasarela para terceros | Marketing recibe solo segmentos seudonimizados de clientes con consentimiento | H1, H7 |
| Cifrado y tokenización | Datos de salud ilegibles si se filtran | H1, H6 |
| Segmentación por zonas | 5 zonas; el enclave de datos sensibles se aísla primero | H6 |
| Torre de control | SIEM/EDR 24/7 y protocolo de doble reloj (ANCI + Agencia de Datos) | H5, H6 |

## Qué contiene este repositorio

```
├── demo/          Prototipo navegable de la Capa de Confianza (React + Vite)
├── docs/          Propuesta Técnica (PT) y Propuesta Financiera (PF)
│   ├── 00-equipo-y-roles.md
│   ├── 01-diagnostico.md
│   ├── 02-arquitectura.md         diseño detallado de los 6 módulos
│   ├── 03-matriz-ley-control.md   marco legal y traducción técnico-legal
│   ├── 04-hoja-de-ruta.md         fases e indicadores
│   ├── 05-gobierno-y-costos.md    comité, RACI, costo relativo, riesgos
│   ├── 06-alcance.md              real / simulado / recortado + decisiones
│   ├── 07-propuesta-financiera.md inversión, retorno y sensibilidad
│   ├── modelo_economico.py        calcula las cifras de la PF
│   ├── 08-recomendaciones-futuras.md
│   └── 09-lecciones-y-autoevaluacion.md
├── kit/           Kit operativo listo para usar
│   ├── playbook-doble-reloj.md
│   ├── plantillas/                ANCI, Agencia de Datos, aviso a clientes
│   ├── rat.csv                    Registro de Actividades de Tratamiento
│   ├── matriz-iam.csv             roles y permisos
│   ├── clasificacion-y-conservacion.md
│   ├── eipd-fidelizacion.md
│   └── procedimiento-arcop.md
└── presentacion/  Capturas de respaldo de la demo
```

## La demo

Un recorrido guiado de 5 pasos pensado para un cliente **sin conocimientos técnicos**: preguntas simples, comparaciones «hoy vs. con la Capa de Confianza» y animaciones. El detalle técnico está en `docs/` y en la presentación. La demo se ejecuta localmente (no se publica en línea).

| Paso | Pregunta | Qué se hace | Lógica real por dentro |
|---|---|---|---|
| 1 · Tus datos | ¿Sabes dónde están los datos de tus clientes? | Buscar los datos en 10 sistemas, ver qué guarda cada uno y sus problemas, descargar el inventario | Clasificador por reglas, inventario en CSV |
| 2 · Quién ve qué | ¿Quién puede ver la ficha de un cliente? | Ver la misma ficha como químico, cajero, agencia, técnico o atacante; comparar hoy vs. con la capa | Enmascaramiento por rol, cifrado AES-256-GCM |
| 3 · Marketing | ¿Qué recibe la agencia de marketing? | Enviar el pedido de la agencia por la capa y ver cómo se convierte en grupos anónimos | Consentimiento, código anónimo HMAC-SHA256, k-anonimato (k = 5) |
| 4 · Un ataque | ¿Qué pasa si hackean la tienda online? | Simular un ataque con dos farmacias en paralelo, con y sin preparación | Plazos legales del doble reloj |
| 5 · El plan | ¿Cómo y en cuánto tiempo se resuelve? | Ver el plan de 11 meses avanzar y los 8 problemas pasar a «resuelto» | — (avance simulado) |

### Ejecutar localmente

Requiere Node.js 20 o superior.

```bash
cd demo
npm install
npm run dev          # abre http://localhost:5173
```

Otros comandos:

```bash
npm run build                    # genera demo/dist (sitio estático)
node scripts/generar-datos.mjs   # regenera los datos ficticios (determinista)
node scripts/exportar-kit.mjs    # regenera kit/rat.csv y kit/matriz-iam.csv
```

## Stack y herramientas

| Uso | Herramienta |
|---|---|
| Demo | React 19 + Vite, sin backend (sitio estático) · íconos lucide-react |
| Criptografía real en la demo | Web Crypto API del navegador (HMAC-SHA256, AES-256-GCM, SHA-256) |
| Datos | JSON ficticios generados con semilla fija (`demo/scripts/generar-datos.mjs`) |
| Tipografías | Inter, JetBrains Mono (empaquetadas, funcionan sin internet) |
| Herramientas propuestas para producción | Keycloak o IdP comercial · Wazuh o SIEM cloud · KMS del proveedor cloud · ZTNA · HashiCorp Vault (ver `docs/05-gobierno-y-costos.md`) |
| Marcos de referencia | NIST CSF 2.0 · ISO/IEC 27001 · ISO/IEC 27701 · RGPD (guía interpretativa) |

## Estado

| Entregable | Estado |
|---|---|
| Diagnóstico y 8 brechas | ✅ |
| Arquitectura y diseño detallado de los 6 módulos | ✅ |
| Matriz ley → control y protocolo de doble reloj | ✅ |
| Hoja de ruta, indicadores, gobierno y costo relativo | ✅ |
| Kit operativo (playbook, plantillas, RAT, IAM, EIPD, ARCOP, conservación) | ✅ |
| Demo navegable (5 módulos) | ✅ |
| Portal ARCOP y gestor de consentimientos funcionales | ❌ Fuera de alcance (ver `docs/06-alcance.md`) |
| Propuesta Financiera: inversión, retorno y sensibilidad | ✅ Estimaciones referenciales (faltan cotizaciones reales) |
| Recomendaciones futuras, lecciones aprendidas y autoevaluación | ✅ |
| Verificación de cada artículo contra el texto oficial en BCN | ⚠️ Parcial: vigencias y plazos de reporte verificados; numeración de artículos desde fuentes secundarias |
