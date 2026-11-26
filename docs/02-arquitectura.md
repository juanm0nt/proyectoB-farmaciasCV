# 02 · Arquitectura: la Capa de Confianza

## Idea central

En vez de rehacer la infraestructura, se superpone una **capa delgada de seis módulos** por la que debe pasar todo acceso a datos. **Ningún sistema se migra ni se reescribe.** Es escalable «por enchufe»: una sucursal, app o proveedor nuevo solo se conecta a la capa.

```mermaid
flowchart TB
  subgraph Actores
    C[Clientes · web, app, sucursal]
    E[Empleados]
    P[Proveedores y marketing]
  end
  subgraph Capa[Capa de Confianza]
    ID[Identidad única<br/>SSO + MFA + roles]
    PT[Pasarela para terceros<br/>segmentos seudonimizados]
    ZN[Segmentación<br/>5 zonas de red]
    MV[Mapa vivo de datos<br/>inventario + RAT]
    CT[Cifrado y tokenización<br/>AES-GCM + KMS]
    TC[Torre de control<br/>SIEM/EDR + doble reloj]
  end
  subgraph Existentes[Sistemas existentes · se conservan]
    L[Heredados: POS, ERP]
    CL[Servicios cloud]
    B[Bases de clientes y compras]
    A[Apps y facturación]
  end
  C --> ID
  E --> ID
  P --> PT
  ID --> ZN
  PT --> ZN
  ZN --> L & CL & B & A
  MV -. descubre y clasifica .-> Existentes
  CT -. protege campos sensibles .-> B
  TC -. monitorea .-> Capa
```

### Alternativas evaluadas

| Alternativa | Resultado | Decisión |
|---|---|---|
| Rehacer la arquitectura completa | Ordenada a largo plazo; 12–24 meses, cara | Descartada |
| Cumplimiento solo documental | Rápida y barata; no reduce el riesgo real | Descartada |
| **Capa de Confianza superpuesta** | Modular, escalable, baja intervención | **Elegida** |

---

## Módulo 1 · Mapa vivo de datos

**Qué hace:** descubrimiento y clasificación automática (semanal) de los datos en todos los sistemas conectados.

- **Clasificación en 4 niveles:** Público, Interno, Personal y **Sensible-Salud** (ver `kit/clasificacion-y-conservacion.md`).
- **Cómo clasifica:** reglas sobre el nombre del campo (vocabulario clínico, identificadores) y sobre el valor (expresiones regulares de RUT, correo, teléfono, coordenadas y códigos CIE-10; nombres de fármacos).
- **Salida:** el Registro de Actividades de Tratamiento (RAT) con nivel, ubicación, país, dueño, plazo de conservación y terceros (ver `kit/rat.csv`).
- **En la demo:** el clasificador es real (`demo/src/lib/clasificador.js`); los conectores a los sistemas son simulados con registros de muestra.

## Módulo 2 · Identidad única (IAM)

- **SSO + MFA** para empleados y proveedores; ninguna cuenta compartida.
- **Roles por función** (matriz completa en `kit/matriz-iam.csv`):

| Rol | Identificación | Compras con receta | Recetas y diagnósticos |
|---|---|---|---|
| Químico farmacéutico | Completo | Completo | Completo (puede destokenizar) |
| Cajero / auxiliar | Enmascarado | Enmascarado | Sin acceso |
| Analista e-commerce | Enmascarado | Tokenizado | Sin acceso |
| Marketing interno / proveedor | Sin acceso | Solo agregado | Sin acceso |
| Administrador TI | Tokenizado | Tokenizado | Tokenizado (PAM, sesión grabada) |
| DPO | Completo | Enmascarado | Sin acceso |

- **PAM** para cuentas administrativas, **revisión de accesos trimestral** y **baja automática** al desvincular (integración con RR.HH.).
- **Herramienta:** Keycloak o un IdP comercial, según licencias existentes. Para sistemas heredados sin SSO: proxy de acceso.

## Módulo 3 · Pasarela para terceros (pieza central)

Marketing deja de conectarse a la base. Pide **segmentos** a una API y recibe solo datos seudonimizados o agregados, y solo de clientes con consentimiento expreso.

```mermaid
sequenceDiagram
  participant A as Agencia de marketing
  participant P as Pasarela
  participant G as Gestor de consentimientos
  participant B as Base de compras (enclave)
  A->>P: Solicitud de segmento (ZTNA + token con alcance)
  P->>P: Verifica contrato de mandato y finalidad en el RAT
  P->>B: Consulta interna (la agencia nunca toca la base)
  P->>G: ¿Consentimiento expreso para datos de salud con fines de marketing?
  P->>P: Minimiza · seudonimiza (HMAC por campaña) · k-anonimato (k=5)
  P->>P: Registra en bitácora con hash encadenado
  P-->>A: Segmento: seudónimo, rango etario, región, frecuencia
  A->>P: Envío de campaña a los seudónimos
  P->>P: Re-identifica internamente y envía (la agencia no recibe contactos)
```

**Reglas de la pasarela:**

1. Autenticación del proveedor por ZTNA + certificado + token de API con alcance limitado.
2. Solo proveedores con **contrato de mandato (DPA)** vigente y finalidad registrada.
3. **Filtro de consentimiento:** solo clientes con consentimiento expreso para el uso de datos de salud en marketing.
4. **Minimización:** se eliminan nombre, RUT, contacto y diagnóstico.
5. **Seudonimización HMAC-SHA256** con llave secreta y contexto de campaña: el mismo cliente tiene seudónimos distintos en campañas distintas, así que no se pueden cruzar.
6. **k-anonimato (k = 5):** grupos de menos de 5 personas se generalizan (región → «Zona sur») o se suprimen.
7. **Bitácora** de cada entrega con hash SHA-256 encadenado.

Alternativa para análisis más complejos: **sala limpia de datos** (el proveedor ejecuta consultas aprobadas sin ver registros individuales).

## Módulo 4 · Cifrado y tokenización

| Campo | Dónde está | Tratamiento |
|---|---|---|
| Diagnóstico (CIE-10) | Base de compras, recetas | Token AES-256-GCM |
| Principio activo y categoría terapéutica asociados a RUT | Base de compras, CRM, e-commerce | Token AES-256-GCM |
| RUT asociado a compras con receta | Base de compras, POS | Token AES-256-GCM |
| Receta escaneada | Repositorio de recetas | Cifrado de archivo + acceso solo QF |
| Datos en tránsito | Todos | TLS 1.2 o superior |
| Bases y respaldos | Todos | Cifrado en reposo; respaldo inmutable |

- **Llaves:** en el KMS del proveedor cloud (o HSM), nunca junto a los datos. Rotación anual programada y rotación inmediata ante un incidente; re-tokenización en lote.
- **Destokenización:** solo roles autorizados (químico farmacéutico para dispensar), con registro en la bitácora.
- **En la demo:** tokenización, destokenización por rol y rotación de llave son reales (Web Crypto API).

## Módulo 5 · Segmentación por zonas

| Zona | Contiene | Puede hablar con | Bloqueado |
|---|---|---|---|
| Sucursales / POS | Cajas, equipos de sucursal | Capa (API), red corporativa (facturación) | Internet directo, enclave sensible |
| E-commerce (DMZ) | Web, app, su base | Capa (API de datos) | Enclave sensible, red corporativa |
| **Enclave de datos sensibles** | Base histórica de compras, recetas | Solo la capa (pasarela, IAM, KMS) | Todo acceso directo de usuarios y proveedores |
| Red corporativa | ERP, RR.HH., estaciones de trabajo | Capa, sucursales (facturación) | Enclave sensible (salvo vía capa) |
| Proveedores | Accesos de terceros | Solo ZTNA por aplicación o API de pasarela | VPN abierta, escritorio remoto permanente |

Se **aísla primero el enclave sensible**: así, un ataque al e-commerce (como el del simulacro) no alcanza los datos de salud.

## Módulo 6 · Torre de control

- **SIEM + EDR** (Wazuh o SIEM cloud), monitoreo de las bases sensibles y alertas 24/7. Si no hay equipo propio, **SOC externo**.
- **Protocolo de doble reloj**: un mismo incidente activa la Ley 21.663 (ANCI) y la Ley 21.719 (Agencia de Datos). Detalle en `kit/playbook-doble-reloj.md`.
- **Respaldos 3-2-1** con copia inmutable y pruebas de restauración semestrales.
