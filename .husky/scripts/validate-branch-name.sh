#!/bin/bash
# Script de validação de nome de branch - FarmVet Backend
# Valida padrão: <tipo>/<descrição>

source "$(dirname "$0")/../_/config.sh"

current_branch=$(get_current_branch)

# Pular validação para branches especiais
if is_protected_branch "$current_branch"; then
  exit 0
fi

# Padrão: <tipo>/<descrição>
# Tipos permitidos conforme plano_gcs.md: feat, fix, hotfix, style, chore, docs, test, rm, refactor, perf, ci, build, merge
if ! echo "$current_branch" | grep -E '^(feat|fix|hotfix|style|chore|docs|test|rm|refactor|perf|ci|build|merge)/.+' > /dev/null; then
  echo -e "${RED}❌ ERRO: Nome da branch '$current_branch' não segue o padrão requerido${NC}"
  echo ""
  echo -e "${CYAN}📋 Padrão aceito: ${BOLD}<tipo>/<descrição>${NC}"
  echo ""
  echo -e "${YELLOW}🏷️  Tipos válidos:${NC}"
  for type_desc in "${BRANCH_TYPES[@]}"; do
    type=$(echo "$type_desc" | cut -d':' -f1)
    desc=$(echo "$type_desc" | cut -d':' -f2)
    echo -e "   • ${BOLD}$type${NC} - $desc"
  done
  echo ""
  echo -e "${GREEN}✅ Exemplos válidos:${NC}"
  echo -e "   ${BOLD}feat/adicionar-login${NC}"
  echo -e "   ${BOLD}fix/corrigir-validacao${NC}"
  echo -e "   ${BOLD}docs/atualizar-readme${NC}"
  echo ""
  
  # Sugestão inteligente baseada no nome atual
  echo -e "${CYAN}💡 Sugestão: Renomeie sua branch${NC}"
  
  # Detectar possível tipo no nome
  suggested_type=""
  if echo "$current_branch" | grep -qi "feature\|feat\|funcionalidade"; then
    suggested_type="feat"
  elif echo "$current_branch" | grep -qi "fix\|bug\|corr"; then
    suggested_type="fix"
  elif echo "$current_branch" | grep -qi "doc"; then
    suggested_type="docs"
  elif echo "$current_branch" | grep -qi "test"; then
    suggested_type="test"
  elif echo "$current_branch" | grep -qi "refactor"; then
    suggested_type="refactor"
  elif echo "$current_branch" | grep -qi "hotfix\|urgente"; then
    suggested_type="hotfix"
  else
    suggested_type="feat"
  fi
  
  # Limpar nome e criar sugestão
  clean_name=$(echo "$current_branch" | sed 's/[^a-zA-Z0-9-]/-/g' | tr '[:upper:]' '[:lower:]' | sed 's/--*/-/g' | sed 's/^-//' | sed 's/-$//')
  suggested_branch="$suggested_type/$clean_name"
  
  echo -e "   ${YELLOW}git branch -m $suggested_branch${NC}"
  echo ""
  
  exit 1
fi

echo -e "${GREEN}✅ Nome da branch '$current_branch' está correto${NC}"
exit 0
