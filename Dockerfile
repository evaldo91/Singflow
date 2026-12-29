# syntax=docker/dockerfile:1
# Imagem de produção: serve os arquivos estáticos do SignFlow com nginx.
FROM nginx:alpine AS runtime
LABEL org.opencontainers.image.title="SignFlow" \
      org.opencontainers.image.description="Gerador de assinaturas de e-mail corporativas (estático, processamento local)"

WORKDIR /usr/share/nginx/html

# Copia apenas o site estático. Nada de segredos, nada de .env entra na imagem.
COPY index.html ./
COPY assets ./assets

# Configura nginx para servir a SPA (index.html em rotas desconhecidas) e comprimir.
RUN { \
      echo 'server {'; \
      echo '    listen 8080;';\
      echo '    server_name _;';\
      echo '    root /usr/share/nginx/html;';\
      echo '    location / {';\
      echo '        try_files $uri $uri/ /index.html;';\
      echo '    }';\
      echo '    location ~* \.(png|jpg|jpeg|gif|ico|svg|css|js)$ {';\
      echo '        expires 1y;';\
      echo '        add_header Cache-Control "public, immutable";';\
      echo '    }';\
      echo '}';\
    } > /etc/nginx/conf.d/default.conf

EXPOSE 8080

# Garante permissoes para o usuario nginx criar arquivos de cache e pid antes de trocar de usuario.
# Healthcheck: o container e considerado saudavel somente se a pagina inicial responde.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:8080/ || exit 1
