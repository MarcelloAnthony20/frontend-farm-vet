#!/bin/bash
# Valida commits não pushados - FarmVet Backend

source "$(dirname "$0")/../config.sh"

current_branch=$(get_current_branch)

# Verificar se há commits não pushados
# Se a branch existe no remoto, comparar com ela
if git rev-parse --verify origin/"$current_branch" >/dev/null 2>&1; then
  unpushed_commits=$(git log origin/"$current_branch".."$current_branch" --oneline 2>/dev/null)
else
  # Se não existe no remoto, comparar com a branch base (develop ou main)
  base_branch=""
  if git rev-parse --verify origin/develop >/dev/null 2>&1; then
    base_branch="origin/develop"
  elif git rev-parse --verify origin/main >/dev/null 2>&1; then
    base_branch="origin/main"
  fi

  if [ -n "$base_branch" ]; then
    # Pegar apenas commits que não existem em NENHUMA branch remota
    unpushed_commits=$(git log $base_branch.."$current_branch" --not --remotes=origin --oneline 2>/dev/null)
  else
    # Fallback: últimos 10 commits
    unpushed_commits=$(git log "$current_branch" --oneline 2>/dev/null | head -10)
  fi
fi

if [ -z "$unpushed_commits" ]; then
  echo -e "${GREEN}✅ Nenhum commit não pushado para validar${NC}"
  exit 0
fi

echo -e "${CYAN}🔍 Validando commits não pushados...${NC}"
echo ""

# Validar cada commit não pushado
invalid_commits=0
while IFS= read -r commit_line; do
  commit_hash=$(echo "$commit_line" | awk '{print $1}')
  commit_msg=$(echo "$commit_line" | cut -d' ' -f2-)

  # Ignorar commits de merge automáticos do GitHub/GitLab
  if echo "$commit_msg" | grep -qE '^Merge (pull request|branch)'; then
    continue
  fi

  # Verificar se segue o padrão (com ou sem escopo)
  if ! echo "$commit_msg" | grep -qE '^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm)(\([^)]+\))?: '; then
    echo -e "${RED}❌ Commit inválido:${NC} $commit_hash - $commit_msg"
    ((invalid_commits++))
  fi
done <<< "$unpushed_commits"

if [ $invalid_commits -gt 0 ]; then
  echo ""
  echo -e "${YELLOW}⚠️  Encontrados $invalid_commits commit(s) com formato inválido${NC}"
  echo -e "${CYAN}💡 Considere usar 'git rebase -i' para corrigir as mensagens${NC}"
  echo ""

  read -p "Continuar mesmo assim? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
fi

echo -e "${GREEN}✅ Validação de commits concluída${NC}"
exit 0
