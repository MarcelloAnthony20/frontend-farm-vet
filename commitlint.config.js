// Commitlint Config - FarmVet Frontend
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Escopo é opcional - aceita commits com ou sem escopo
    // Ex: 'build: mensagem' ou 'build(deps): mensagem'
    'scope-empty': [0],

    // Tipos permitidos do plano_gcs.md
    'type-enum': [
      2,
      'always',
      [
        'feat',      // Nova funcionalidade
        'fix',       // Correção de bug
        'hotfix',    // Correção urgente
        'perf',      // Melhoria de performance
        'refactor',  // Refatoração
        'chore',     // Manutenção
        'docs',      // Documentação
        'style',     // Formatação
        'build',     // Build/compilação
        'ci',        // Integração contínua
        'test',      // Testes
        'merge',     // Merge de branches
        'revert',    // Reversão
        'conflict',  // Resolução de conflitos
        'rm'         // Remoção de arquivos
      ]
    ],
    // Regras de formatação (português)
    'header-max-length': [2, 'always', 120],
    'subject-case': [0], 
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-min-length': [2, 'always', 10], 
    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never']
  }
};
