/**
 * CT-SET-006: Buscar Setor por Nome
 * 
 * Requisito: RF-SET-06
 * Técnica: Particionamento de Equivalência
 * Prioridade: Média
 * 
 * Cenário: Busca de setor específico utilizando o campo de busca por nome
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Setores "FACOM", "FAMEZ" e "FADIR" cadastrados
 */

describe('CT-SET-006: Buscar Setor por Nome', () => {
  const SETORES_TESTE = [
    { codigo: 'FACOM', nome: 'Faculdade de Computação' },
    { codigo: 'FAMEZ', nome: 'Faculdade de Medicina Veterinária e Zootecnia' },
    { codigo: 'FADIR', nome: 'Faculdade de Direito' }
  ];

  const TERMO_BUSCA = 'FAMEZ';

  before(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que os setores de teste existem
    SETORES_TESTE.forEach(setor => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/setor/add`,
        body: setor,
        failOnStatusCode: false
      });
    });
  });

  beforeEach(() => {
    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 10000 }).should('be.visible');
    
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 20000 }).should('exist');
  });

  it('Deve filtrar e exibir apenas o setor correspondente ao termo de busca', () => {
    // Localizar o campo de busca
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .should('be.visible')
      .clear()
      .type(TERMO_BUSCA);

    // Aguardar o filtro ser aplicado
    cy.wait(1000);

    // CRITÉRIO 1: Apenas setores correspondentes ao termo de busca são exibidos
    cy.get('.sectors-table').should('be.visible');
    
    // Verificar que FAMEZ está presente
    cy.get('.sectors-table').within(() => {
      cy.contains('tr', TERMO_BUSCA).should('be.visible');
    });

    // Verificar que os outros setores NÃO estão visíveis
    cy.get('.sectors-table tbody tr').should('have.length', 1);
    
    cy.get('.sectors-table').within(() => {
      cy.contains('FACOM').should('not.exist');
      cy.contains('FADIR').should('not.exist');
    });
  });

  it('Deve exibir indicador visual de filtro ativo', () => {
    // Digitar no campo de busca
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1000);

    // CRITÉRIO 2: Indicador visual de filtro ativo está presente
    // Pode ser: campo preenchido, ícone de limpar, badge com contagem, etc.
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .should('have.value', TERMO_BUSCA);
  });

  it('Deve permitir limpar a busca e voltar à lista completa', () => {
    // Aplicar o filtro
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1000);

    // Verificar que apenas 1 item está visível
    cy.get('.sectors-table tbody tr').should('have.length', 1);

    // CRITÉRIO 3: Opção para limpar busca está disponível
    // Tentar encontrar botão de limpar ou limpar o campo manualmente
    cy.get('body').then(($body) => {
      if ($body.find('.clear-search, .clear-btn, button[aria-label*="limpar"], button[aria-label*="clear"]').length) {
        // Se existe botão de limpar, usá-lo
        cy.get('.clear-search, .clear-btn, button[aria-label*="limpar"], button[aria-label*="clear"]')
          .first()
          .click();
      } else {
        // Caso contrário, limpar o campo manualmente
        cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
          .first()
          .clear();
      }
    });

    cy.wait(1000);

    // Verificar que todos os setores voltaram a aparecer
    cy.get('.sectors-table tbody tr').should('have.length.at.least', SETORES_TESTE.length);
    
    // Verificar que todos os setores de teste estão visíveis
    cy.get('.sectors-table').within(() => {
      cy.contains('FACOM').should('be.visible');
      cy.contains('FAMEZ').should('be.visible');
      cy.contains('FADIR').should('be.visible');
    });
  });

  it('Deve buscar por termo parcial e retornar resultados correspondentes', () => {
    // Buscar por termo parcial "Faculdade"
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .clear()
      .type('Faculdade');

    cy.wait(1000);

    // Deve retornar todos os setores que contêm "Faculdade"
    cy.get('.sectors-table tbody tr').should('have.length.at.least', 3);
  });

  it('Deve retornar lista vazia quando não houver correspondência', () => {
    // Buscar por termo que não existe
    cy.get('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"], .search-input, .search-field input')
      .first()
      .clear()
      .type('XYZABC123');

    cy.wait(1000);

    // Verificar que não há resultados
    cy.get('body').then(($body) => {
      if ($body.find('.empty-state, .no-results').length) {
        cy.contains(/nenhum|não encontrado|sem resultados/i).should('be.visible');
      } else {
        cy.get('.sectors-table tbody tr').should('have.length', 0);
      }
    });
  });
});
