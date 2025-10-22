# Git Hooks - FarmVet Frontend

Configuração de Git Hooks usando Husky + Lint-staged, conforme Plano de Gestão de Configuração de Software.

## 📋 Hooks Configurados

### `pre-commit`
- ✅ Bloqueia commits diretos em `main` e `develop`
- ✅ Valida nome da branch (padrão: `<tipo>/<descrição>`)
- ✅ Sugere correção automática de nomes inválidos
- ✅ **Executa ESLint automaticamente em arquivos staged (lint-staged)**
- ✅ **Verifica tamanho de arquivos (>10MB bloqueado)**
- ✅ **Avisa sobre arquivos binários**

### `commit-msg`
- ✅ Valida mensagem de commit com Commitlint
- ✅ Formato: `<tipo>: <descrição>` (SEM escopo)
- ✅ Mostra histórico de commits como exemplo
- ✅ Sugere correção automática com `git commit --amend`

### `pre-push`
- ✅ Bloqueia push direto em `main` e `develop`
- ✅ Orienta uso de Pull Requests

### `post-commit`
- ✅ Confirma sucesso do commit
- ✅ Mostra estatísticas pessoais
- ✅ Calcula streak de commits corretos
- ✅ Sugere próximos passos

## 🎯 Tipos de Commit Permitidos

Conforme `plano_gcs.md`:

| Tipo | Descrição |
|------|-----------|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `hotfix` | Correção urgente |
| `perf` | Melhoria de performance |
| `refactor` | Refatoração |
| `chore` | Manutenção |
| `docs` | Documentação |
| `style` | Formatação |
| `build` | Build/compilação |
| `ci` | Integração contínua |
| `test` | Testes |
| `merge` | Merge de branches |
| `revert` | Reversão |
| `conflict` | Resolução de conflitos |
| `rm` | Remoção de arquivos |

## 🚀 Uso

### Commit Normal
```bash
git add .
git commit -m "feat: adicionar validação de estoque"
```

### Commit com Commitizen (recomendado)
```bash
npm run commit
```

### Commit com Wizard Interativo
```bash
npm run commit:wizard
```

## 💡 Exemplos

### ✅ Commits Válidos
```bash
feat: adicionar controle de vencimento de medicamentos
fix: corrigir validação de cnpj no cadastro
docs: atualizar documentação do endpoint de movimentações
perf: otimizar busca de produtos por categoria farmacêutica
refactor: reorganizar lógica de cálculo de estoque mínimo
test: adicionar testes unitários para validação de lote
```

### ❌ Commits Inválidos
```bash
Adicionar nova feature          # Sem tipo
feat(api): nova funcionalidade  # Com escopo (não permitido)
Fix: bug                        # Tipo com maiúscula
feat: Adicionar login           # Descrição com maiúscula
feat: adicionar login.          # Ponto final
```

### ✅ Branches Válidas
```bash
feat/cadastro-medicamentos-veterinarios
fix/corrigir-validacao-cnpj
docs/atualizar-readme
test/cobertura-testes-movimentacao-estoque
```

### ❌ Branches Inválidas
```bash
minha-feature              # Sem tipo
feature/nova-api           # Tipo errado (deve ser 'feat')
feat/Nova-API              # Com maiúsculas
```

## 🔧 Correção de Erros

### Se errar o nome da branch:
O hook sugere automaticamente:
```bash
❌ Branch 'minha-feature' inválida
💡 Comando para renomear:
   git branch -m feat/minha-feature
```

### Se errar a mensagem de commit:
```bash
❌ Commit inválido
💡 Sugestão:
   fix: corrigir bug do login
   
🔧 Para corrigir:
   git commit --amend -m "fix: corrigir bug do login"
```

## 📊 Estatísticas

Após cada commit, você verá:
- Porcentagem de commits válidos (últimos 50)
- Streak de commits corretos consecutivos
- Status geral (Excelente 🏆 / Bom 👍 / Pode melhorar 💪)

## 🛠️ Scripts Internos

Todos os scripts estão em `.husky/scripts/`:

- `check-branch-protection.sh` - Proteção de branches
- `validate-branch-name.sh` - Validação e sugestão de nomes
- `show-commit-history.sh` - Mostra exemplos do histórico
- `suggest-commit-fix.sh` - Sugere correções automáticas
- `commit-stats.sh` - Calcula estatísticas
- `commit-wizard.sh` - Wizard interativo completo

## 📚 Referências

- [Plano de GCS](../../docs/gerencia_de_configuracao/plano_gcs.md)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Husky](https://typicode.github.io/husky/)
- [Commitlint](https://commitlint.js.org/)
