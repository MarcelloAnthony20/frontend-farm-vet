#!/bin/bash
# Script de proteção de branches - FarmVet Backend
# Impede commits diretos em main/develop

source "$(dirname "$0")/../_/config.sh"

current_branch=$(get_current_branch)

if is_protected_branch "$current_branch"; then
  echo -e "${RED}❌ ERRO: Não é permitido commitar diretamente na branch '$current_branch'${NC}"
  echo ""
  echo -e "${CYAN}🔧 Solução: Crie uma nova branch para suas alterações:${NC}"
  echo -e "   ${YELLOW}git checkout -b feat/minha-nova-funcionalidade${NC}"
  echo -e "   ${YELLOW}git checkout -b fix/correcao-bug${NC}"
  echo -e "   ${YELLOW}git checkout -b docs/atualizacao-documentacao${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Branch '$current_branch' liberada para commit${NC}"
exit 0
