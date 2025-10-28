#!/bin/bash
# Wizard interativo para criação de commits - FarmVet Backend

source "$(dirname "$0")/../_/config.sh"

echo -e "${BOLD}${CYAN}📝 Assistente de Commit - FarmVet${NC}"
echo ""

# Mostrar arquivos staged
echo -e "${YELLOW}📂 Arquivos staged:${NC}"
git diff --cached --name-status | while read status file; do
  case $status in
    A) echo -e "   ${GREEN}✓${NC} $file (novo)" ;;
    M) echo -e "   ${BLUE}~${NC} $file (modificado)" ;;
    D) echo -e "   ${RED}✗${NC} $file (deletado)" ;;
    *) echo -e "   • $file" ;;
  esac
done
echo ""

# Mostrar tipos disponíveis
echo -e "${CYAN}1️⃣  Escolha o tipo do commit:${NC}"
echo ""
i=1
declare -a types_array
for type_desc in "${COMMIT_TYPES[@]}"; do
  type=$(echo "$type_desc" | cut -d':' -f1)
  desc=$(echo "$type_desc" | cut -d':' -f2)
  types_array[$i]=$type
  printf "   ${BOLD}%2d)${NC} %-10s - %s\n" $i "$type" "$desc"
  ((i++))
done
echo ""

# Ler escolha do tipo
read -p "Número (1-${#COMMIT_TYPES[@]}): " type_choice

if [[ "$type_choice" =~ ^[0-9]+$ ]] && [ "$type_choice" -ge 1 ] && [ "$type_choice" -le "${#COMMIT_TYPES[@]}" ]; then
  selected_type="${types_array[$type_choice]}"
else
  echo -e "${RED}❌ Escolha inválida${NC}"
  exit 1
fi

echo ""
echo -e "${CYAN}2️⃣  Digite a descrição (minúscula, verbo infinitivo):${NC}"
read -p "Descrição: " description

# Validar que não está vazio
if [ -z "$description" ]; then
  echo -e "${RED}❌ Descrição não pode estar vazia${NC}"
  exit 1
fi

# Converter para minúscula
description=$(echo "$description" | tr '[:upper:]' '[:lower:]' | sed 's/\.$//')

# Mensagem final
commit_message="$selected_type: $description"

echo ""
echo -e "${GREEN}✅ Mensagem gerada:${NC}"
echo -e "   ${BOLD}$commit_message${NC}"
echo ""

# Confirmar
read -p "Confirmar commit? (y/n/edit): " confirm

case $confirm in
  y|Y|s|S)
    git commit -m "$commit_message"
    echo -e "${GREEN}✅ Commit realizado com sucesso!${NC}"
    ;;
  e|E|edit)
    read -p "Digite a mensagem corrigida: " edited_message
    git commit -m "$edited_message"
    echo -e "${GREEN}✅ Commit realizado com sucesso!${NC}"
    ;;
  *)
    echo -e "${YELLOW}⚠️  Commit cancelado${NC}"
    exit 1
    ;;
esac
