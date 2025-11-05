# Dockerfile - FarmVet Frontend
# Node.js + Vue 3 + Vite

FROM node:20-alpine as base

# Configuração de trabalho
WORKDIR /app

# Instalar dependências globais necessárias
RUN apk add --no-cache \
    git \
    curl

# ========================================
# Stage: Development
# ========================================
FROM base as development

ENV NODE_ENV=development

# Otimização: Copiar arquivos de dependências primeiro (cache de layers)
COPY package.json package-lock.json ./

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Vite dev server
# --host 0.0.0.0 permite acesso de fora do container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

EXPOSE 3000

# ========================================
# Stage: Build (para produção)
# ========================================
FROM base as build

ENV NODE_ENV=production

# Otimização: Copiar arquivos de dependências primeiro
COPY package.json package-lock.json ./

# Instalar dependências (incluindo devDependencies para build)
RUN npm ci

# Copiar código fonte
COPY . .

# Build da aplicação
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ========================================
# Stage: Production (Nginx)
# ========================================
FROM nginx:alpine as production

# Copiar build do stage anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuração customizada do Nginx
COPY .docker/nginx.conf /etc/nginx/conf.d/default.conf

# Expor porta
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# Nginx roda em foreground
CMD ["nginx", "-g", "daemon off;"]
