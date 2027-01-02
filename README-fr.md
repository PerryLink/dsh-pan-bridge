<div align="center">

# dsh-pan-bridge

**Passerelle légère multiplateforme pour Baidu Pan, Quark Pan et 123Pan avec limite 50 Mo et envois approuvés pour DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · Zéro Configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge` (Cordis ID : `perrylink-pan-bridge`) unifie la recherche sur Baidu Pan, Quark Pan et 123Pan sans monter tout le disque. Il télécharge un fichier unique à la demande sous une limite stricte `<= 50 Mo` dans un cache local SHA-256 et protège les envois par un aperçu Dry-Run par défaut plus un jeton d'approbation explicite.

## Fonctionnalités Clés

- **Façade unifiée pour trois clouds** : Une interface unique pour Baidu Pan, Quark Pan et 123Pan sans dépendance native.
- **Barrière stricte `<= 50 Mo`** : Bloque tout fichier dépassant la limite avec `SIZE_GATE_EXCEEDED`.
- **Cache local SHA-256** : Réutilise instantanément les fichiers inchangés (`cacheHit: true`).
- **Envoi Dry-Run + jeton d'approbation** : `pan_archive_upload` exige `confirmApproval: true` et un jeton valide avant d'écrire.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `pan_list_files` | R0 Lecture locale | Liste les fichiers distants par fournisseur et préfixe de chemin |
| `pan_search` | R0 Lecture locale | Recherche des fichiers par mot-clé, fournisseur et taille maximale |
| `pan_pull_local` | R1 Écriture cache local | Télécharge à la demande un fichier `<= 50 Mo` dans le cache local SHA-256 |
| `pan_archive_upload` | R2 Écriture approuvée | Téléverse un fichier local pour archivage (Dry-Run par défaut ; approbation et jeton requis) |

## Installation Rapide

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## Configuration

Ce plugin fonctionne sans aucune configuration. Gérez tous les identifiants cloud via `dsh-keyseam`, sans aucun cookie ni jeton en clair.

## Sécurité et Limites de Données

- **Isolation d'exécution** : `Controlled Local Index + Keyseam Ref` — recherche, limite 50 Mo et cache SHA-256 s'exécutent localement ; les identifiants sont gérés par `dsh-keyseam`.
- **Limite de données de bout en bout** : `Egress: Unknown (Host-Managed)` — les métadonnées et résumés Dry-Run entrent dans le contexte LLM selon l'hôte DSH.
- **Garde-fous** : Aucun outil de suppression ni de vidage de corbeille ; tout téléchargement supérieur à 50 Mo est bloqué.

## Documentation et Licence

- Fiche marché (ZH) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché (EN) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Storyboard des captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)
