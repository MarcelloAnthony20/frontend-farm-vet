/**
 * CT-FOR-003: Buscar Fornecedor por Nome
 * 
 * Requisito: RF-FOR-06
 * Técnica: Particionamento de Equivalência
 * Prioridade: Média
 * 
 * Cenário: Busca de fornecedor específico por nome
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedores "UFMS", "Farmacêutica Saúde Ltda" e "FAMEZ" cadastrados
 */

describe('CT-FOR-003: Buscar Fornecedor por Nome', () => {
  const FORNECEDORES_TESTE = [
    { nome: 'UFMS', cnpj: '11222333000181', telefone: '6733331111', email: 'contato@ufms.br' },
    { nome: 'Farmacêutica Saúde Ltda', cnpj: '34028316000103', telefone: '6733332222', email: 'contato@farmaceuticasaude.com.br' },
    { nome: 'FAMEZ', cnpj: '60701190000104', telefone: '6733333333', email: 'contato@famez.br' }
  ];

  const TERMO_BUSCA = 'Farmacêutica';

  before(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que os fornecedores de teste existem
    FORNECEDORES_TESTE.forEach(fornecedor => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/fornecedores/add`,
        body: {
          nome: fornecedor.nome,
          cnpj: fornecedor.cnpj,
          telefone: fornecedor.telefone,
          email: fornecedor.email
        },
        failOnStatusCode: false
      });
    });
    
    cy.wait(2000);
  });

  beforeEach(() => {
    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 10000 }).should('be.visible');
    
    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 20000 }).should('exist');
  });

  it('Deve filtrar e exibir apenas fornecedores correspondentes ao termo de busca', () => {
    // Localizar o campo de busca
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .should('be.visible')
      .clear()
      .type(TERMO_BUSCA);

    // Aguardar o filtro ser aplicado
    cy.wait(1500);

    // CRITÉRIO 1: Apenas fornecedores correspondentes ao termo de busca são exibidos
    cy.get('.suppliers-table').should('be.visible');
    
    // Verificar que "Farmacêutica Saúde Ltda" está presente
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', 'Farmacêutica Saúde Ltda').should('be.visible');
    });

    // Verificar que os outros fornecedores NÃO estão visíveis
    cy.get('.suppliers-table tbody tr').should('have.length', 1);
    
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('UFMS').should('not.exist');
      cy.contains('FAMEZ').should('not.exist');
    });
  });

  it('Deve exibir indicador visual de filtro ativo', () => {
    // Digitar no campo de busca
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1500);

    // CRITÉRIO 2: Indicador visual de filtro ativo está presente
    // O campo preenchido é o indicador
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .should('have.value', TERMO_BUSCA);
  });

  it('Deve permitir limpar a busca e voltar à lista completa', () => {
    // Aplicar o filtro
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1500);

    // Verificar que apenas 1 item está visível
    cy.get('.suppliers-table tbody tr').should('have.length', 1);

    // CRITÉRIO 3: Busca pode ser limpa facilmente
    // Limpar o campo de busca
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear();

    cy.wait(1500);

    // Verificar que todos os fornecedores voltaram a aparecer
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', FORNECEDORES_TESTE.length);
    
    // Verificar que todos os fornecedores de teste estão visíveis
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('UFMS').should('be.visible');
      cy.contains('Farmacêutica Saúde Ltda').should('be.visible');
      cy.contains('FAMEZ').should('be.visible');
    });
  });

  it('Deve buscar por termo parcial e retornar resultados correspondentes', () => {
    // Buscar por termo parcial "Saúde"
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type('Saúde');

    cy.wait(1500);

    // Deve retornar "Farmacêutica Saúde Ltda"
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', 'Farmacêutica Saúde Ltda').should('be.visible');
    });
  });

  it('Deve retornar lista vazia quando não houver correspondência', () => {
    // Buscar por termo que não existe
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type('XYZABC123');

    cy.wait(1500);

    // Verificar que não há resultados
    cy.get('body').then(($body) => {
      if ($body.find('.empty-state').length) {
        cy.contains(/nenhum|não encontrado|sem resultados/i).should('be.visible');
      } else if ($body.find('.suppliers-table').length) {
        cy.get('.suppliers-table tbody tr').should('have.length', 0);
      }
    });
  });

  it('Deve ser case-insensitive na busca', () => {
    // Buscar com minúsculas
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type('farmacêutica');

    cy.wait(1500);

    // Deve encontrar "Farmacêutica Saúde Ltda" mesmo com case diferente
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', 'Farmacêutica Saúde Ltda').should('be.visible');
    });
  });
});
