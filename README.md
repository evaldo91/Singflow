# SignFlow

[![CI/CD](https://github.com/evaldo91/Singflow/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/evaldo91/Singflow/actions/workflows/ci-cd.yml)
[![Site](https://img.shields.io/badge/site-online-276749)](https://butzke.tech/Singflow/)

Gerador de assinaturas de e-mail com identidade visual própria, pré-visualização em tempo real e processamento local dos dados pessoais (LGPD). O SignFlow funciona como site estático ou como aplicação Node.js + Docker com configurações compartilhadas entre a equipe.

## Capturas de tela

### Gerador

![SignFlow — gerador de assinaturas com pré-visualização em tempo real](docs/images/signflow-gerador.png)

### Painel de administração

![SignFlow — painel de temas, empresas e campos da assinatura](docs/images/signflow-painel.png)

## Funcionalidades

- **Tema padrão `signflow-paper`**: papel quente (`#fbf9f4`), verde-pinheiro (`#276749`) e tipografia editorial (Fraunces + Manrope).
- **10 temas extras**: Catppuccin Mocha/Latte, Ayu Dark, Dracula, Everforest Dark, Gruvbox Dark, Kanagawa Wave, Monokai Pro, Nightfox e Nord.
- **Fontes embarcadas**: os arquivos WOFF2 ficam em `assets/fonts/`; a página não depende do Google Fonts em tempo de execução.
- **Pré-visualização em tempo real** em canvas, com download em PNG e cópia da imagem.
- **Painel protegido por senha**: gerencia empresas, logos, cores, campos, temas e configurações.
- **Campos dinâmicos**: nome, função, setor, telefone, WhatsApp, Telegram, e-mail e campos extras por empresa.
- **Privacidade por padrão (LGPD)**: os dados pessoais digitados ficam no navegador e são usados apenas para montar a imagem da assinatura.

## Instalação

### 1. Hospedado (GitHub Pages)

A versão pública está em **https://butzke.tech/Singflow/** (alias de `https://evaldo91.github.io/Singflow/`). Nesse modo não há backend: as configurações gerais ficam no `localStorage` do navegador de cada pessoa. O GitHub Pages publica automaticamente a cada push na branch `main`; o workflow CI/CD valida HTML, testes e a imagem Docker em pushes e pull requests.

### 2. Docker (recomendado para uso em equipe)

Requisitos: Docker Engine com o plugin Compose.

```bash
git clone https://github.com/evaldo91/Singflow.git
cd Singflow

cp .env.example .env
# Edite o .env e troque ADMIN_PASSWORD

docker compose up -d --build
```

Abra **http://127.0.0.1:3000**. Por padrão a porta fica acessível apenas neste computador (`BIND_ADDR=127.0.0.1`).

```bash
docker compose ps          # status e healthcheck
docker compose logs -f web # logs do servidor
docker compose down        # parar e remover o container
```

O `docker-compose.yml` monta `./config.json` em `/app/config.json`. Assim, as configurações gerais sobrevivem a rebuilds e a imagem Docker é autossuficiente: leva `server.js`, `index.html`, `assets/` (incluindo CSS, JS, imagens e fontes) e as dependências de produção. O container roda como usuário `node` (não-root), com `no-new-privileges` e healthcheck em `/health`.

### 3. Node.js sem Docker

Requisitos: Node.js 20 ou superior.

```bash
git clone https://github.com/evaldo91/Singflow.git
cd Singflow

npm ci
ADMIN_PASSWORD=uma-senha-forte npm start
```

Acesse **http://localhost:3000**. Para rodar em outra porta: `PORT=8080 npm start`. O arquivo `config.json` na raiz é usado como armazenamento das configurações.

## Variáveis de ambiente

| Variável | Padrão | Usada por | Descrição |
| --- | --- | --- | --- |
| `PORT` | `3000` | Docker Compose | Porta publicada no host. O servidor dentro do container sempre escuta na 3000. |
| `PORT` | `3000` | Node.js direto | Porta em que o Express escuta. |
| `BIND_ADDR` | `127.0.0.1` | Docker Compose | Interface de rede do host. Use `0.0.0.0` para expor na rede local. |
| `ADMIN_PASSWORD` | `admin` | Docker Compose, Node.js | Senha do painel administrativo. Defina um valor forte no `.env`; nunca versione o `.env`. |
| `IMAGE_TAG` | `latest` | Docker Compose | Tag da imagem local gerada pelo build. |
| `CONFIG_FILE` | `./config.json` | Node.js | Caminho alternativo para o arquivo de configuração (usado também nos testes). |

## Como funciona

1. **Gerador (navegador)**: os campos preenchidos e a renderização da assinatura acontecem no cliente. Nenhum dado pessoal é enviado ao servidor.
2. **Configurações gerais**: empresas, cores, campos, temas e o hash da senha administrativa compõem o objeto de configuração.
3. **Modo servidor (Docker ou Node.js)**: o frontend chama `GET /api/config` ao carregar e `POST /api/config` ao salvar no painel. O backend Express grava o JSON em `config.json` e também mantém uma cópia no `localStorage` como fallback. Outros endpoints: `GET /` (aplicação) e `GET /health` (monitoramento).
4. **Modo estático (GitHub Pages)**: sem backend, `/api/config` não existe; o frontend usa apenas o `localStorage` do navegador.

## Contador de versão

A versão exibida no rodapé do app começa em **1.00** no primeiro commit e sobe **+1** no último número a cada commit (`1.01`, `1.02`, ...). A regra é `1.(N-1)`, onde `N` é o número de commits do histórico.

- O hook `.githooks/pre-commit` roda `scripts/sync-version.sh` antes de cada commit, recalcula a versão a partir de `git rev-list --count HEAD`, atualiza o `<strong id="appVersion">` no `index.html` e prepara a alteração.
- O hook é ativado automaticamente pelo `npm install`/`npm ci` (script `prepare`), ou manualmente com `git config core.hooksPath .githooks`.
- Para atualizar sem commitar: `npm run version:sync`.
- O CI valida a versão com `npm run version:check` (o checkout usa `fetch-depth: 0` para ter o histórico completo). Commits de merge criados pelo GitHub, que não executam hooks locais, apenas geram aviso.

## Privacidade e LGPD

- **Dados pessoais** (nome, cargo, setor, telefone, WhatsApp, Telegram, e-mail): processados exclusivamente no navegador e usados para gerar a imagem da assinatura. Não são persistidos nem transmitidos.
- **Dados de configuração** (nome da empresa, cores, campos, tema): não contêm dados pessoais e podem ser salvos no `config.json` do servidor ou no `localStorage`, conforme o modo de uso.
- **Direito ao esquecimento**: o painel oferece a opção de restaurar os padrões e limpar o armazenamento local.
- Em produção, sirva o site por HTTPS e proteja o `config.json` com permissões restritas; não registre dados pessoais em logs.

## Testes e qualidade

```bash
npm ci
npm test                       # node:test — 7 testes do backend
npm run version:check          # versão do rodapé x número de commits
node --check assets/js/app.js  # sintaxe do frontend
npx htmlhint@0.11.0 index.html # validação do HTML (usa .htmlhintrc)
```

O pipeline `.github/workflows/ci-cd.yml` roda em push e pull request para `main`:

1. **Validar HTML** — confere o contador de versão (`npm run version:check`) e roda `htmlhint index.html` (o `.htmlhintrc` permite o atributo SVG `viewBox` em camelCase).
2. **Testes do backend** — `npm test` com Node 20.
3. **Construir imagem Docker e testar localmente** — valida o Compose, faz o build e sobe o container verificando `/`, `/health`, `/api/config` e `/assets/js/app.js`.
A publicação no GitHub Pages é feita pelo fluxo nativo do GitHub a cada push na `main`, sem job de deploy duplicado no workflow (evita duas implantações concorrentes para o mesmo commit).

## Estrutura do projeto

```text
.
├── .env.example              # modelo das variáveis de ambiente
├── .github/workflows/ci-cd.yml
├── .githooks/pre-commit      # atualiza o contador de versão a cada commit
├── .htmlhintrc               # configuração do validador HTML
├── Dockerfile                # imagem node:20-alpine de produção
├── docker-compose.yml        # serviço web + volume do config.json
├── config.json               # configurações compartilhadas
├── index.html                # aplicação (gerador + painel)
├── assets/
│   ├── css/style.css         # temas, layout e @font-face locais
│   ├── fonts/                # Fraunces e Manrope em WOFF2 + licenças OFL
│   ├── img/                  # logos enviadas pelo painel
│   └── js/app.js             # lógica do gerador, canvas e painel
├── docs/images/              # capturas usadas neste README
├── scripts/
│   ├── sync-version.sh       # calcula 1.(N-1) e atualiza o rodapé
│   └── check-version.sh      # valida a versão no CI
├── server.js                 # backend Express e API de configuração
├── test/server.test.js       # testes do backend
├── README.md
└── README.docker.md          # ponteiro para este README
```

## Como reverter

- **Parar o serviço local** (não apaga dados): `docker compose down`.
- **Remover também a imagem local** (o `config.json` é preservado): `docker compose down --rmi local`.
- **Desfazer um commit publicado**: `git revert <hash-do-commit>` e `git push`. O CI valida a reversão e o GitHub Pages republica automaticamente o estado anterior.
- **Voltar a imagem Docker anterior**: `IMAGE_TAG=v1 docker compose up -d --build` ou faça checkout do commit desejado e rode `docker compose up -d --build`.

## Licença

MIT, conforme indicado no rodapé da aplicação. As fontes Fraunces e Manrope são distribuídas sob a SIL Open Font License 1.1; os textos estão em `assets/fonts/OFL-Fraunces.txt` e `assets/fonts/OFL-Manrope.txt`.
