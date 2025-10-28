#!/bin/bash
# Detecta console.log, dd(), var_dump esquecidos - FarmVet

source "$(dirname "$0")/../_/config.sh"

echo -e "${CYAN}🔍 Verificando debug statements...${NC}"

# Obter arquivos staged
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM)

if [ -z "$STAGED_FILES" ]; then
  exit 0
fi

# Padrões a buscar
DEBUG_PATTERNS=(
  "console\.log"
  "console\.debug"
  "console\.warn"
  "debugger"
  "dd\("
  "dump\("
  "var_dump"
  "print_r"
  "var_export"
)

found_debug=0
for file in $STAGED_FILES; do
  if [ -f "$file" ]; then
    # Verificar extensão
    ext="${file##*.}"
    
    case $ext in
      js|ts|vue|jsx|tsx)
        # JavaScript/TypeScript/Vue
        if grep -nE "(console\.(log|debug|warn|error)|debugger)" "$file" > /dev/null 2>&1; then
          if [ $found_debug -eq 0 ]; then
            echo ""
            echo -e "${YELLOW}⚠️  Debug statements encontrados:${NC}"
            echo ""
          fi
          echo -e "${RED}📁 $file:${NC}"
          grep -nE "(console\.(log|debug|warn|error)|debugger)" "$file" | head -3
          echo ""
          ((found_debug++))
        fi
        ;;
      php)
        # PHP
        if grep -nE "(dd\(|dump\(|var_dump|print_r|var_export)" "$file" > /dev/null 2>&1; then
          if [ $found_debug -eq 0 ]; then
            echo ""
            echo -e "${YELLOW}⚠️  Debug statements encontrados:${NC}"
            echo ""
          fi
          echo -e "${RED}📁 $file:${NC}"
          grep -nE "(dd\(|dump\(|var_dump|print_r|var_export)" "$file" | head -3
          echo ""
          ((found_debug++))
        fi
        ;;
    esac
  fi
done

if [ $found_debug -gt 0 ]; then
  echo -e "${CYAN}💡 Remova os debug statements antes de commitar${NC}"
  echo ""
  
  read -p "Continuar mesmo assim? (y/n): " answer
  if [[ "$answer" != "y" && "$answer" != "Y" ]]; then
    exit 1
  fi
fi

echo -e "${GREEN}✅ Verificação de debug concluída${NC}"
exit 0
