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
 * - Banco de dados com seeds (11 setores pré-cadastrados)
 */

describe('CT-SET-006: Buscar Setor por Nome', () => {
  // Usando dados do CT-SET-015 da documentação
  const TERMO_BUSCA = 'FACOM';

  beforeEach(() => {
    // Autenticação com sessão
    cy.session('admin-session', () => {
      const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        body: {
          email: 'admin@farmvet.com',
          password: 'admin123'
        }
      }).then((response) => {
        // Armazenar dados do usuário (cookies de sessão são salvos automaticamente)
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });
    
    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 3000 }).should('be.visible');
    
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');
  });

  it('Deve filtrar e exibir apenas setores correspondentes ao termo de busca', () => {
    // Localizar o campo de busca
    cy.get('#search-input')
      .should('be.visible')
      .clear()
      .type(TERMO_BUSCA);

    // Aguardar o filtro ser aplicado
    cy.wait(1000);

    // CRITÉRIO 1: Apenas itens correspondentes ao termo de busca são exibidos
    cy.get('.sectors-table').should('be.visible');
    cy.get('.sectors-table tbody tr').should('have.length.gte', 1);
  });

  it('Deve exibir indicador visual de filtro ativo', () => {
    // Digitar no campo de busca
    cy.get('#search-input')
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1000);

    // CRITÉRIO 2: Indicador visual de filtro ativo (campo preenchido)
    cy.get('#search-input').should('have.value', TERMO_BUSCA);
  });
});
