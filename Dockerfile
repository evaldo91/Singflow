# syntax=docker/dockerfile:1
# Imagem de produção: backend Node.js + arquivos estáticos do SignFlow
FROM node:20-alpine AS runtime

LABEL org.opencontainers.image.title="SignFlow" \
      org.opencontainers.image.description="Gerador de assinaturas de e-mail corporativas (backend + frontend estático)"

WORKDIR /app

# Copia apenas o necessário
COPY package*.json ./
COPY server.js ./
COPY index.html ./
COPY assets ./assets

# Instala dependências de produção
RUN npm ci --only=production

# Garante permissões para o usuário node
RUN mkdir -p /app/data && \
    chown -R node:node /app

EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/config || exit 1

# Roda como usuário não-root
USER node

CMD ["node", "server.js"]
