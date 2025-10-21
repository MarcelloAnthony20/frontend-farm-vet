#!/bin/bash
# Script de verificação de tamanho de arquivos - FarmVet Frontend

source "$(dirname "$0")/../_/config.sh"

# Verificar arquivos grandes (>10MB)
large_files=$(git diff --cached --name-only | while read file; do
  if [ -f "$file" ]; then
    size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
    if [ "$size" -gt 10000000 ]; then
      echo "$file: $size bytes"
    fi
  fi
done)

if [ -n "$large_files" ]; then
  echo -e "${RED}❌ ERRO: Arquivos muito grandes detectados:${NC}"
  echo "$large_files"
  echo ""
  echo -e "${CYAN}🔧 Solução: Considere usar Git LFS para arquivos grandes ou remova-os do commit${NC}"
  exit 1
fi

# Verificar arquivos binários não permitidos (avisar apenas)
binary_files=$(git diff --cached --name-only | while read file; do
  if [ -f "$file" ]; then
    if file "$file" 2>/dev/null | grep -v ":.*text" | grep -v ":.*empty" | grep -q .; then
      echo "$file"
    fi
  fi
done)

if [ -n "$binary_files" ]; then
  echo -e "${YELLOW}⚠️  AVISO: Arquivos binários detectados:${NC}"
  echo "$binary_files"
  echo ""
  echo -e "${CYAN}ℹ️  Arquivos binários são permitidos, mas verifique se são necessários no repositório${NC}"
  echo ""
fi

echo -e "${GREEN}✅ Verificação de arquivos concluída${NC}"
exit 0
