#!/bin/bash
# Verifica se branch está atualizada com origin - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

current_branch=$(get_current_branch)

# Fetch silenciosamente
git fetch origin "$current_branch" --quiet 2>/dev/null || exit 0

# Verificar se branch local está atrás da remote
LOCAL=$(git rev-parse @ 2>/dev/null)
REMOTE=$(git rev-parse @{u} 2>/dev/null)
BASE=$(git merge-base @ @{u} 2>/dev/null)

if [ "$LOCAL" = "$REMOTE" ]; then
  echo -e "${GREEN}✅ Branch está atualizada com origin${NC}"
  exit 0
elif [ "$LOCAL" = "$BASE" ]; then
  echo -e "${YELLOW}⚠️  Sua branch está ATRÁS de origin/$current_branch${NC}"
  echo ""
  echo -e "${CYAN}💡 Atualize antes de fazer push:${NC}"
  echo -e "   ${BOLD}git pull --rebase origin $current_branch${NC}"
  echo ""
  
  read -p "Continuar mesmo assim? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
elif [ "$REMOTE" = "$BASE" ]; then
  echo -e "${GREEN}✅ Sua branch está à frente de origin${NC}"
  exit 0
else
  echo -e "${YELLOW}⚠️  Sua branch DIVERGIU de origin/$current_branch${NC}"
  echo ""
  echo -e "${CYAN}💡 Resolva a divergência:${NC}"
  echo -e "   ${BOLD}git pull --rebase origin $current_branch${NC}"
  echo ""
  
  read -p "Continuar mesmo assim? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
fi

exit 0
