<div align="center">

# dsh-pan-bridge

**Plattformübergreifende Bridge für Baidu Pan, Quark Pan & 123Pan mit 50-MB-Pull-Gate und freigegebenen Uploads für DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · Zero-Config

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-pan-bridge` (Cordis ID: `perrylink-pan-bridge`) bündelt die Suche über Baidu Pan, Quark Pan und 123Pan ohne schweres Laufwerks-Mounting. Es lädt einzelne Dateien bei Bedarf hinter einem harten `<= 50 MB`-Gate in einen lokalen SHA-256-Cache und schützt Uploads über Standard-Dry-Run-Vorschau plus explizites Freigabetoken.

## Kernfunktionen

- **Einheitliche Schnittstelle für drei Cloud-Drives**: Baidu Pan, Quark Pan und 123Pan ohne native Abhängigkeiten.
- **Hartes `<= 50 MB`-Gate**: Lehnt größere Einzeldateien mit `SIZE_GATE_EXCEEDED` ab.
- **SHA-256-Cache-Wiederverwendung**: Unveränderte Dateien werden sofort per `cacheHit: true` geliefert.
- **Standard-Dry-Run + Freigabetoken**: `pan_archive_upload` erfordert `confirmApproval: true` und ein gültiges Token.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `pan_list_files` | R0 Lokal nur lesen | Listet Remote-Verzeichnisse nach Anbieter und Pfadpräfix auf |
| `pan_search` | R0 Lokal nur lesen | Sucht Dateien nach Stichwort, Anbieter und Maximalgröße |
| `pan_pull_local` | R1 Lokaler Cache | Lädt eine einzelne Datei `<= 50 MB` bei Bedarf in den lokalen SHA-256-Cache |
| `pan_archive_upload` | R2 Freigabe-Upload | Lädt eine lokale Datei zur Archivierung hoch (Standard Dry-Run; Freigabe und Token erforderlich) |

## Schnellinstallation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## Konfiguration

Dieses Plugin benötigt keine Konfiguration. Verwalten Sie alle Cloud-Zugangsdaten über `dsh-keyseam`-Referenzen ohne Klartext-Cookies oder Tokens.

## Sicherheit & Datengrenzen

- **Ausführungsisolation**: `Controlled Local Index + Keyseam Ref` — Suche, 50-MB-Gate und SHA-256-Cache laufen lokal; Zugangsdaten liegen in `dsh-keyseam`.
- **Ende-zu-Ende-Datengrenze**: `Egress: Unknown (Host-Managed)` — Metadaten und Dry-Run-Zusammenfassungen gelangen gemäß DSH-Host in den LLM-Kontext.
- **Schutzgrenzen**: Keine Lösch- oder Papierkorb-Werkzeuge; Einzeldatei-Pulls über 50 MB werden hart blockiert.

## Dokumentation & Lizenz

- Marktbeschreibung (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktbeschreibung (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)
