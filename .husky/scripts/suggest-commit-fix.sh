#!/bin/bash
# Script de sugestão de correção de commit - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

commit_msg="$1"

# Tentar detectar o tipo correto
suggested_type=""
suggested_msg=""

# Detectar palavras-chave comuns
if echo "$commit_msg" | grep -qi "adiciona\|adicionar\|add\|nova\|novo\|implementa\|implementar"; then
  suggested_type="feat"
elif echo "$commit_msg" | grep -qi "corrig\|fix\|bug\|erro"; then
  suggested_type="fix"
elif echo "$commit_msg" | grep -qi "doc\|readme"; then
  suggested_type="docs"
elif echo "$commit_msg" | grep -qi "test\|teste"; then
  suggested_type="test"
elif echo "$commit_msg" | grep -qi "refactor"; then
  suggested_type="refactor"
elif echo "$commit_msg" | grep -qi "style\|format"; then
  suggested_type="style"
elif echo "$commit_msg" | grep -qi "hotfix\|urgente\|crítico"; then
  suggested_type="hotfix"
elif echo "$commit_msg" | grep -qi "remove\|remov\|delet"; then
  suggested_type="rm"
elif echo "$commit_msg" | grep -qi "merge"; then
  suggested_type="merge"
elif echo "$commit_msg" | grep -qi "perf\|performance\|otimiza"; then
  suggested_type="perf"
elif echo "$commit_msg" | grep -qi "build"; then
  suggested_type="build"
elif echo "$commit_msg" | grep -qi "ci\|pipeline"; then
  suggested_type="ci"
elif echo "$commit_msg" | grep -qi "chore\|config"; then
  suggested_type="chore"
else
  suggested_type="feat"
fi

# Limpar mensagem: remover tipo existente, escopo, e converter para minúscula
clean_msg="$commit_msg"

# Remover tipo existente (feat:, fix:, etc) se presente
clean_msg=$(echo "$clean_msg" | sed -E 's/^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm):\s*//')

# Remover escopo (ex: (api), (backend)) se presente
clean_msg=$(echo "$clean_msg" | sed -E 's/^(feat|fix|hotfix|perf|refactor|chore|docs|style|build|ci|test|merge|revert|conflict|rm)?\([^)]+\):\s*//')

# Converter primeira letra para minúscula e remover ponto final
clean_msg=$(echo "$clean_msg" | sed 's/^./\L&/' | sed 's/\.$//')

# Converter toda a mensagem para minúscula
clean_msg=$(echo "$clean_msg" | tr '[:upper:]' '[:lower:]')

# Corrigir verbos no passado para infinitivo
if echo "$clean_msg" | grep -qE '^(adicionado|corrigido|removido|atualizado|implementado)'; then
  clean_msg=$(echo "$clean_msg" | sed 's/^adicionado/adicionar/' | sed 's/^corrigido/corrigir/' | sed 's/^removido/remover/' | sed 's/^atualizado/atualizar/' | sed 's/^implementado/implementar/')
fi

suggested_msg="$suggested_type: $clean_msg"

echo -e "${GREEN}💡 Sugestão de correção:${NC}"
echo -e "   ${BOLD}$suggested_msg${NC}"
echo ""
echo -e "${CYAN}🔧 Para corrigir o último commit:${NC}"
echo -e "   ${YELLOW}git commit --amend -m \"$suggested_msg\"${NC}"
echo ""
