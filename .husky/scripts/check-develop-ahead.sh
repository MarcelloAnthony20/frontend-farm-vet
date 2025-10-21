#!/bin/bash
# Verifica se develop está muito à frente - FarmVet

source "$(dirname "$0")/../_/config.sh"

current_branch=$(get_current_branch)

# Pular se estiver em main ou develop
if is_protected_branch "$current_branch"; then
  exit 0
fi

# Fetch develop silenciosamente
git fetch origin develop --quiet 2>/dev/null || exit 0

# Verificar quantos commits develop está à frente
commits_ahead=$(git rev-list --count HEAD..origin/develop 2>/dev/null || echo "0")

if [ "$commits_ahead" = "0" ]; then
  echo -e "${GREEN}✅ Sua branch está atualizada com develop${NC}"
  exit 0
fi

if [ "$commits_ahead" -gt 20 ]; then
  echo -e "${RED}⚠️  A branch develop está ${BOLD}$commits_ahead commits${NC}${RED} à frente!${NC}"
  echo ""
  echo -e "${CYAN}💡 Sua branch pode estar desatualizada. Considere:${NC}"
  echo -e "   ${BOLD}git rebase origin/develop${NC}"
  echo -e "   ${BOLD}git merge origin/develop${NC}"
  echo ""
  echo -e "${YELLOW}⚠️  Pode haver conflitos potenciais${NC}"
  echo ""
  
  read -p "Continuar sem atualizar? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
elif [ "$commits_ahead" -gt 10 ]; then
  echo -e "${YELLOW}ℹ️  A branch develop está $commits_ahead commits à frente${NC}"
  echo -e "${CYAN}💡 Considere atualizar sua branch em breve${NC}"
  echo ""
fi

exit 0
