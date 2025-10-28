# 🐳 Docker - FarmVet Frontend

Ambiente dockerizado para o frontend Vue 3 + Vite.

## 📋 Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- Backend rodando em http://localhost:8000

## 🚀 Quick Start

### Subir o container

```bash
docker compose -f .docker/docker-compose.yml up -d
```

**O que acontece automaticamente:**
- ✅ Dependências instaladas
- ✅ Vite dev server inicia
- ✅ Hot reload ativo
- ✅ Frontend disponível em http://localhost:5173

### Acessar aplicação

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000 (deve estar rodando)

## 🛠️ Comandos Essenciais

```bash
# Subir container
docker compose -f .docker/docker-compose.yml up -d

# Ver logs
docker compose -f .docker/docker-compose.yml logs -f

# Parar container
docker compose -f .docker/docker-compose.yml down

# Rebuild (após mudanças no Dockerfile)
docker compose -f .docker/docker-compose.yml up -d --build

# Acessar shell
docker compose -f .docker/docker-compose.yml exec frontend sh

# Instalar pacote
docker compose -f .docker/docker-compose.yml exec frontend npm install <pacote>
```

## 🔧 Desenvolvimento

O código é mapeado via volumes - mudanças aparecem instantaneamente no navegador (HMR).

**Conectar ao Backend:**
O `.env` deve ter:
```bash
VITE_API_URL=http://localhost:8000
```

⚠️ Use `localhost`, não `backend` - o navegador roda no host, não no Docker.

## 🐛 Troubleshooting

**Porta 5173 em uso:**
```bash
# Mude a porta no docker-compose.yml
ports:
  - "5174:5173"
```

**Hot reload não funciona (Windows):**
Adicione ao `vite.config.ts`:
```typescript
server: {
  watch: {
    usePolling: true
  }
}
```

**Limpar tudo e recomeçar:**
```bash
docker compose -f .docker/docker-compose.yml down
docker compose -f .docker/docker-compose.yml up -d --build
```

## � Wsindows

Funciona normalmente no Windows com Docker Desktop. O arquivo `.gitattributes` garante que scripts shell usem line endings corretos (LF).
