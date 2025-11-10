# 🐳 Docker - FarmVet Frontend

Ambiente dockerizado para o frontend Vue 3 + Vite com comunicação via rede interna.

## 📋 Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- Backend dockerizado (para criar a rede `farmvet`)

**✅ Nada mais é necessário!** Node.js 20 e todas as dependências já vêm incluídas no container. Você não precisa instalar nada na sua máquina.

## 🚀 Quick Start

### ⚠️ Ordem de inicialização

**IMPORTANTE**: Backend primeiro, frontend depois (para rede compartilhada).

```bash
# 1. Primeiro, suba o backend (cria rede farmvet)
cd ../backend && docker compose -f .docker/docker-compose.yml up -d

# 2. Depois, suba o frontend
cd ../frontend && docker compose -f .docker/docker-compose.yml up
```

**O que acontece automaticamente:**
- ✅ Conecta na rede `farmvet` do backend
- ✅ Dependências instaladas
- ✅ Vite dev server inicia  
- ✅ Hot reload ativo
- ✅ Frontend disponível em http://localhost:3000

### Acessar aplicação

- **Frontend**: http://localhost:3000  
- **API interna**: `http://backend:8000` (comunicação entre containers)
- **API externa**: http://localhost:8000 (para browser/testes)

## 🛠️ Comandos Essenciais

```bash
# Subir container
docker compose -f .docker/docker-compose.yml up -d

# Ver logs
docker compose -f .docker/docker-compose.yml logs -f

# Ver status e portas dos containers
docker compose -f .docker/docker-compose.yml ps

# Ver portas mapeadas
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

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

**Comunicação com Backend:**

✅ **Configuração atual**: `VITE_API_URL=http://backend:8000`
- Frontend container → Backend container (rede interna)
- Browser → Frontend (localhost:5173) 
- Browser pode acessar API diretamente (localhost:8000)

**Como funciona:**
- SSR/Build: usa `http://backend:8000` (rede Docker)
- Client-side: browser resolve localhost automaticamente

## 🐛 Troubleshooting

**Erro: "Network farmvet not found"**
```bash
# Suba o backend primeiro
cd ../backend && docker compose -f .docker/docker-compose.yml up -d
cd ../frontend && docker compose -f .docker/docker-compose.yml up
```

**Porta 5173 em uso:**
```bash
# Mude a porta no docker-compose.yml
ports:
  - "5174:5173"
```

**Frontend não conecta no backend:**
1. Verifique se backend está rodando: `docker ps | grep farmvet-backend`
2. Verifique rede: `docker network ls | grep farmvet`
3. Teste API: `curl http://localhost:8000`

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

## 🪟 Windows

Funciona normalmente no Windows com Docker Desktop. O arquivo `.gitattributes` garante que scripts shell usem line endings corretos (LF).

## 📚 Links Relacionados

- [Backend Docker](../backend/.docker/DOCKER.md) - Documentação do backend
- [Documentação Vite](https://vitejs.dev/guide/) - Guia oficial Vite
- [Vue.js](https://vuejs.org/) - Framework frontend
