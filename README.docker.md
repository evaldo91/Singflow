# Docker e CI/CD — SignFlow

O SignFlow é um site estático (HTML/CSS/JS), sem backend nem banco de dados. Todo o processamento ocorre no navegador do usuário (LGPD).

## Arquivos novos

- `Dockerfile` — empacota o site em uma imagem `nginx:alpine` mínima, servindo apenas `index.html` e `assets/`.
- `docker-compose.yml` — sobe o site localmente em `http://127.0.0.1:8080` (apenas este computador por padrão).
- `.dockerignore` — impede que `.git`, `.github`, `.env` e documentação entrem na imagem.
- `.gitignore` — bloqueia `.env` e dependências locais do git.
- `.github/workflows/ci-cd.yml` — pipeline no GitHub Actions: valida HTML (`htmlhint`), constrói a imagem Docker, testa o container ligado e publica no GitHub Pages quando entra na branch `main`.

## Como rodar localmente

1. (Opcional) Crie um `.env` só se precisar mudar porta ou bind:
   ```bash
   cp .env.example .env   # crie manualmente se quiser
   ```
2. Suba o serviço:
   ```bash
   docker compose up -d --build
   ```
3. Abra: `http://127.0.0.1:8080`
4. Pare:
   ```bash
   docker compose down
   ```

Por padrão a porta fica aberta **só neste computador** (`127.0.0.1`). Para abrir na rede local, defina `BIND_ADDR=0.0.0.0` no `.env`.

## Segredos

Não há segredos no código. O site é estático e processa tudo localmente. Se futuramente adicionar variáveis de ambiente, guarde-as em `.env` (já ignorado pelo git e pela imagem) e nunca no `Dockerfile` nem no `docker-compose.yml`.

## Como reverter

- **Parar o site agora (sem apagar nada):**
  ```bash
  docker compose down
  ```
- **Desfazer uma mudança no código já versionada:**
  ```bash
  git revert <hash-do-commit>
  git push
  ```
  O CI/CD volta a gerar e publicar a versão revertida no GitHub Pages.
- **Voltar para uma versão anterior publicada no GitHub Pages:** acesse o histórico de deploys em *Settings → Pages* no GitHub e reimplante o commit desejado, ou faça `git revert` + `push` do commit anterior.
- **Remover tudo o que este pacote criou (ele é 100% novo e isolado):**
  ```bash
  docker compose down --rmi local
  rm -f Dockerfile docker-compose.yml .dockerignore .gitignore README.docker.md
  rm -rf .github/workflows
  rmdir .github 2>/dev/null || true
  ```
  Nenhum arquivo original do SignFlow foi alterado.
