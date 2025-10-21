#!/bin/bash
# Script para mostrar histórico de commits recentes - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

echo -e "${CYAN}📚 Últimos commits do repositório (como exemplo):${NC}"
echo ""

# Mostrar últimos 5 commits no formato correto
git log -5 --pretty=format:"   • %s" 2>/dev/null | head -5

echo ""
echo ""
echo -e "${YELLOW}💡 Siga o mesmo padrão!${NC}"
echo ""
