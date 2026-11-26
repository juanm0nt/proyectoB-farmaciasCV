# Kit operativo de la Capa de Confianza

Herramientas listas para usar o adaptar. Cada pieza está ligada a un hallazgo de la auditoría.

| Archivo | Para qué sirve | Hallazgo | Responsable |
|---|---|---|---|
| [`playbook-doble-reloj.md`](playbook-doble-reloj.md) | Qué hacer, quién y en qué plazo ante un incidente que activa ambas leyes | H5 | CISO |
| [`plantillas/`](plantillas/) | Textos preaprobados: alerta temprana ANCI, segundo informe, notificación a la Agencia, aviso a clientes | H5 | CISO · DPO · Legal |
| [`rat.csv`](rat.csv) | Registro de Actividades de Tratamiento generado por el Mapa vivo (10 sistemas) | H2 | DPO |
| [`matriz-iam.csv`](matriz-iam.csv) | Roles por función y qué puede ver cada uno | H3 | TI · CISO |
| [`clasificacion-y-conservacion.md`](clasificacion-y-conservacion.md) | Política de clasificación en 4 niveles y tabla de plazos de conservación | H2 · H4 | DPO |
| [`eipd-fidelizacion.md`](eipd-fidelizacion.md) | Evaluación de impacto de ejemplo del programa de fidelización | H1 | DPO |
| [`procedimiento-arcop.md`](procedimiento-arcop.md) | Cómo responder derechos de los titulares en 30 días | H8 | DPO |

`rat.csv` y `matriz-iam.csv` se regeneran desde la demo con `node demo/scripts/exportar-kit.mjs`, así que el kit y la demo siempre coinciden.

> Caso académico con datos ficticios. Los plazos de conservación y los textos de las plantillas deben validarse con asesoría legal antes de usarse en una empresa real.
