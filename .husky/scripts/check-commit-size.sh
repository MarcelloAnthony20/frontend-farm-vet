#!/bin/bash
# Valida tamanho do commit - FarmVet

source "$(dirname "$0")/../_/config.sh"

# Obter estatísticas do commit
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | wc -l)
LINES_ADDED=$(git diff --cached --numstat | awk '{added+=$1} END {print added}')
LINES_REMOVED=$(git diff --cached --numstat | awk '{removed+=$2} END {print removed}')
TOTAL_CHANGES=$((LINES_ADDED + LINES_REMOVED))

if [ "$STAGED_FILES" -eq 0 ]; then
  exit 0
fi

echo -e "${CYAN}📊 Tamanho do commit:${NC}"
echo -e "   • Arquivos: ${BOLD}$STAGED_FILES${NC}"
echo -e "   • Linhas adicionadas: ${GREEN}+$LINES_ADDED${NC}"
echo -e "   • Linhas removidas: ${RED}-$LINES_REMOVED${NC}"
echo -e "   • Total de mudanças: ${BOLD}$TOTAL_CHANGES${NC}"
echo ""

# Avisar se commit muito grande
if [ $TOTAL_CHANGES -gt 700 ]; then
  echo -e "${YELLOW}⚠️  Commit muito grande! (>700 linhas)${NC}"
  echo ""
  echo -e "${CYAN}💡 Considere quebrar em commits menores:${NC}"
  echo -e "   • Use ${BOLD}git add -p${NC} para adicionar partes do arquivo"
  echo -e "   • Separe refatoração de novas features"
  echo -e "   • Commits menores são mais fáceis de revisar"
  echo ""

  read -p "Continuar com este commit grande? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
elif [ $TOTAL_CHANGES -gt 300 ]; then
  echo -e "${YELLOW}ℹ️  Commit grande (>300 linhas)${NC}"
  echo -e "${CYAN}💡 Se possível, considere dividir em commits menores${NC}"
  echo ""
fi

echo -e "${GREEN}✅ Validação de tamanho concluída${NC}"
exit 0
