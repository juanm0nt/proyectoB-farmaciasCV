# Política de clasificación y tabla de conservación

## Clasificación en 4 niveles

| Nivel | Definición | Ejemplos | Controles mínimos |
|---|---|---|---|
| **Público** | Información pensada para publicarse | Catálogo, precios, horarios de sucursal | Integridad |
| **Interno** | Información operacional sin datos personales | SKU, folios, inventario, montos agregados | Acceso solo con cuenta corporativa (SSO) |
| **Personal** | Identifica o permite identificar a una persona | Nombre, RUT, correo, teléfono, dirección, ubicación, cuenta bancaria | SSO + MFA, roles, cifrado en reposo y tránsito, registro de accesos |
| **Sensible-Salud** | Revela o permite inferir la salud de una persona | Diagnóstico (CIE-10), receta, principio activo o categoría terapéutica asociada a una persona, licencia médica | Todo lo anterior + **tokenización**, enclave aislado, acceso solo por rol autorizado, **consentimiento expreso** para usos distintos de la dispensación, EIPD |

**Regla de agregación:** un registro toma el nivel de su campo más alto. Una compra de «Sertralina 50 mg» asociada a un RUT es *Sensible-Salud*, aunque el campo se llame «descripción».

**Cómo se aplica:** el Mapa vivo clasifica de forma automática por nombre y valor del campo; el dueño del proceso valida el resultado en la revisión trimestral.

## Tabla de conservación (propuesta)

| Datos | Plazo máximo | Al vencer | Fundamento |
|---|---|---|---|
| Compras con receta asociadas a un cliente | 2 años desde la última compra* | Seudonimizar para estadística o suprimir | Proporcionalidad (21.719) |
| Recetas escaneadas | 2 años desde la dispensación* | Suprimir | Proporcionalidad; normativa sanitaria* |
| Datos de clientes sin compras | 5 años desde la última interacción | Suprimir | Proporcionalidad |
| Programa de fidelización | Mientras la cuenta esté activa + 1 año | Suprimir | Consentimiento |
| Documentos tributarios | 6 años | Suprimir | Obligación legal tributaria |
| Datos de trabajadores | Relación laboral + 5 años | Suprimir | Obligación legal laboral |
| Respaldos | 35 días, cifrados e inmutables | Rotación automática | Deber de seguridad |
| Registros de auditoría (bitácoras) | 2 años | Suprimir | Deber de seguridad; investigación de incidentes |
| Planillas compartidas con terceros | **No permitidas** | Eliminar y reemplazar por la pasarela | Sin base de licitud |

\* **A validar con Legal**: la normativa sanitaria sobre farmacias y medicamentos sujetos a control puede exigir plazos mínimos de conservación de recetas y registros. Si existe un plazo legal mayor, prevalece.

**Supresión automática:** el Mapa vivo marca los registros vencidos cada semana; un proceso programado los suprime o seudonimiza y deja constancia en la bitácora.
