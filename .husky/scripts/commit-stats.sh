#!/bin/bash
# Script de estatísticas de commits - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

# Contar commits do autor nos últimos 50 commits
author_email=$(git config user.email)
total_commits=$(git log -50 --author="$author_email" --oneline 2>/dev/null | wc -l)

# Contar commits válidos (que seguem o padrão)
valid_commits=$(git log -50 --author="$author_email" --pretty=format:"%s" 2>/dev/null | grep -cE '^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm):' || echo "0")

# Calcular porcentagem
if [ "$total_commits" -gt 0 ]; then
  percentage=$((valid_commits * 100 / total_commits))
else
  percentage=0
fi

# Calcular streak (commits consecutivos corretos)
streak=0
while IFS= read -r commit_msg; do
  if echo "$commit_msg" | grep -qE '^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm):'; then
    ((streak++))
  else
    break
  fi
done < <(git log -20 --author="$author_email" --pretty=format:"%s" 2>/dev/null)

echo -e "${CYAN}📊 Suas estatísticas (últimos 50 commits):${NC}"
echo -e "   • Commits válidos: ${BOLD}$valid_commits/$total_commits${NC} (${percentage}%)"

if [ "$streak" -gt 0 ]; then
  echo -e "   • Streak atual: ${BOLD}$streak${NC} commits corretos 🔥"
fi

# Emoji baseado na porcentagem
if [ "$percentage" -ge 90 ]; then
  echo -e "   • Status: ${GREEN}Excelente! 🏆${NC}"
elif [ "$percentage" -ge 70 ]; then
  echo -e "   • Status: ${YELLOW}Bom trabalho! 👍${NC}"
else
  echo -e "   • Status: ${RED}Pode melhorar 💪${NC}"
fi

echo ""
