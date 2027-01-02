<div align="center">

# dsh-pan-bridge

**Ponte leve multiplataforma para Baidu Pan, Quark Pan e 123Pan com trava de 50 MB e uploads aprovados para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · Zero Configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge` (Cordis ID: `perrylink-pan-bridge`) unifica a busca no Baidu Pan, Quark Pan e 123Pan sem montar discos inteiros. Baixa arquivos únicos sob demanda atrás de uma trava rígida de `<= 50 MB` com cache local SHA-256 e exige prévia Dry-Run padrão mais token de aprovação explícito para uploads.

## Principais Recursos

- **Fachada unificada para três nuvens**: Uma interface para Baidu Pan, Quark Pan e 123Pan sem dependências nativas.
- **Trava rígida `<= 50 MB`**: Rejeita downloads acima do limite retornando `SIZE_GATE_EXCEEDED`.
- **Cache local SHA-256**: Reaproveita arquivos inalterados instantaneamente (`cacheHit: true`).
- **Upload Dry-Run + token de aprovação**: `pan_archive_upload` exige `confirmApproval: true` e token válido para gravar.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `pan_list_files` | R0 Somente leitura local | Lista entradas remotas por provedor e prefixo de caminho |
| `pan_search` | R0 Somente leitura local | Pesquisa arquivos por palavra-chave, provedor e limite de tamanho |
| `pan_pull_local` | R1 Gravação em cache local | Baixa sob demanda um arquivo `<= 50 MB` para o cache local SHA-256 |
| `pan_archive_upload` | R2 Gravação aprovada | Envia arquivo local para arquivamento (Dry-Run padrão; exige aprovação e token) |

## Instalação Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## Configuração

Este plugin é de configuração zero. Gerencie todas as credenciais das nuvens via referências `dsh-keyseam`, sem cookies ou tokens em texto plano.

## Segurança e Limites de Dados

- **Isolamento de execução**: `Controlled Local Index + Keyseam Ref` — pesquisa, trava de 50 MB e cache SHA-256 rodam localmente; credenciais ficam no `dsh-keyseam`.
- **Limite de dados ponta a ponta**: `Egress: Unknown (Host-Managed)` — metadados e resumos Dry-Run entram no contexto do LLM conforme o host DSH.
- **Proteções**: Não expõe ferramentas de exclusão ou lixeira e bloqueia downloads acima de 50 MB.

## Documentação e Licença

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)
