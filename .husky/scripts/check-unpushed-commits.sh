#!/bin/bash
# Valida commits não pushados - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

current_branch=$(get_current_branch)

# Verificar se há commits não pushados
unpushed_commits=$(git log origin/$current_branch..$current_branch --oneline 2>/dev/null || git log $current_branch --oneline 2>/dev/null | head -10)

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
  
  # Verificar se segue o padrão
  if ! echo "$commit_msg" | grep -qE '^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm): '; then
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
