#!/bin/bash
# Configuração compartilhada dos hooks - FarmVet Frontend

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Branches protegidas
PROTECTED_BRANCHES=("main" "develop" "master")

# Tipos de commit permitidos (conforme plano_gcs.md)
COMMIT_TYPES=(
  "feat:Nova funcionalidade"
  "fix:Correção de bug"
  "hotfix:Correção urgente"
  "perf:Melhoria de performance"
  "refactor:Refatoração"
  "chore:Manutenção"
  "docs:Documentação"
  "style:Formatação"
  "build:Build/compilação"
  "ci:Integração contínua"
  "test:Testes"
  "merge:Merge de branches"
  "revert:Reversão"
  "conflict:Resolução de conflitos"
  "rm:Remoção de arquivos"
)

# Tipos de branch permitidos
BRANCH_TYPES=(
  "feat:Nova funcionalidade"
  "fix:Correção de bug"
  "hotfix:Correção urgente"
  "style:Formatação"
  "chore:Manutenção"
  "docs:Documentação"
  "test:Testes"
  "rm:Remoção"
  "refactor:Refatoração"
  "perf:Performance"
  "ci:CI/CD"
  "build:Build"
  "merge:Merge"
)

# Função para verificar se branch está protegida
is_protected_branch() {
  local branch=$1
  for protected in "${PROTECTED_BRANCHES[@]}"; do
    if [ "$branch" = "$protected" ]; then
      return 0
    fi
  done
  return 1
}

# Função para obter branch atual
get_current_branch() {
  git rev-parse --abbrev-ref HEAD 2>/dev/null
}
