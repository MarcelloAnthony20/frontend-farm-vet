// Commitlint Config - FarmVet Backend
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-empty': [2, 'always'],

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
    'header-max-length': [2, 'always', 72],
    'subject-case': [2, 'always', 'lower-case'], // Tudo minúsculo
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'subject-min-length': [2, 'always', 10], // Mínimo 10 caracteres
    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never']
  }
};
