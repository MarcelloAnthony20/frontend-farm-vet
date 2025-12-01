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
 * - Banco de dados com seeds (15 fornecedores pré-cadastrados)
 */

describe('CT-FOR-003: Buscar Fornecedor por Nome', () => {
  // Buscar fornecedor dos seeds - usar termo que existe nos seeds
  const TERMO_BUSCA = 'saúde'; // Aparece em: MSD, Ceva, Boehringer, Ourofino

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
    
    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 3000 }).should('be.visible');
    
    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 3000 }).should('exist');
  });

  it('Deve filtrar e exibir apenas fornecedores correspondentes ao termo de busca', () => {
    // Localizar o campo de busca
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .should('be.visible')
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1000);

    // CRITÉRIO 1: Apenas fornecedores correspondentes ao termo são exibidos
    cy.get('.suppliers-table').should('be.visible');
    
    // Deve encontrar fornecedores com "saúde" no nome (6 fornecedores dos seeds)
    // MSD, Ceva, Boehringer, Ourofino, Bayer, Hertape
    cy.get('.suppliers-table tbody tr').should('have.length.gte', 6);
    cy.get('.suppliers-table tbody tr').should('have.length.lte', 10);
  });

  it('Deve permitir limpar a busca e voltar à lista completa', () => {
    cy.get('#search-input, input[placeholder*="Pesquisar"]')
      .clear()
      .type(TERMO_BUSCA);

    cy.wait(1000);
    
    // Verificar que filtrou (6 fornecedores com "saúde")
    cy.get('.suppliers-table tbody tr').should('have.length.gte', 6);
    cy.get('.suppliers-table tbody tr').should('have.length.lte', 8);

    // Limpar busca
    cy.get('#search-input, input[placeholder*="Pesquisar"]').clear();
    cy.wait(1000);

    // Lista completa volta (15 fornecedores dos seeds)
    cy.get('.suppliers-table tbody tr').should('have.length.at.least', 10);
  });
});
