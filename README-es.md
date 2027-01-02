<div align="center">

# dsh-pan-bridge

**Puente ligero multiplataforma para Baidu Pan, Quark Pan y 123Pan con límite de 50 MB y subidas con aprobación para DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Controlled Local Index + Keyseam Ref · Cero Configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge` (Cordis ID: `perrylink-pan-bridge`) unifica la búsqueda en Baidu Pan, Quark Pan y 123Pan sin montar discos completos. Descarga archivos individuales bajo demanda con un límite estricto de `<= 50 MB` en caché local SHA-256 y protege cada subida mediante vista previa Dry-Run por defecto más token de aprobación explícito.

## Capacidades Principales

- **Fachada unificada para tres nubes**: Interfaz común para Baidu Pan, Quark Pan y 123Pan sin dependencias nativas.
- **Límite estricto `<= 50 MB`**: Bloquea descargas mayores devolviendo `SIZE_GATE_EXCEEDED`.
- **Caché local SHA-256**: Reutiliza archivos sin cambios de forma instantánea (`cacheHit: true`).
- **Subida Dry-Run + token de aprobación**: `pan_archive_upload` exige `confirmApproval: true` y un token válido para escribir.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `pan_list_files` | R0 Solo lectura local | Lista entradas remotas por proveedor y prefijo de ruta |
| `pan_search` | R0 Solo lectura local | Busca archivos por palabra clave, proveedor y tamaño máximo |
| `pan_pull_local` | R1 Escritura en caché local | Descarga bajo demanda un archivo `<= 50 MB` en la caché local SHA-256 |
| `pan_archive_upload` | R2 Escritura con aprobación | Sube un archivo local para archivar (Dry-Run por defecto; requiere aprobación y token) |

## Instalación Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## Configuración

Este plugin funciona sin configuración adicional. Gestione las credenciales de cada nube mediante referencias de `dsh-keyseam`, sin cookies ni tokens en texto plano.

## Seguridad y Límites de Datos

- **Aislamiento de ejecución**: `Controlled Local Index + Keyseam Ref` — la búsqueda, el límite de 50 MB y la caché SHA-256 corren localmente; las credenciales residen en `dsh-keyseam`.
- **Límite de datos de extremo a extremo**: `Egress: Unknown (Host-Managed)` — los metadatos de directorio y resúmenes Dry-Run pasan al contexto LLM según el host DSH.
- **Protección contra borrado**: No incluye herramientas de eliminación ni vaciado de papelera y bloquea descargas superiores a 50 MB.

## Documentación y Licencia

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)
