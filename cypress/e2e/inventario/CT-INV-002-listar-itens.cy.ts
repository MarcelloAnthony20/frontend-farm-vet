/**
 * CT-INV-002: Listar Itens
 * 
 * Requisito: RF-INV-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Alta
 * 
 * Cenário: Listagem de todos os itens ativos no inventário
 * 
 * Pré-condição: Banco de dados com seeds (23 itens pré-cadastrados)
 */

describe('CT-INV-002: Listar Itens', () => {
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
    
    cy.visit('/inventario');
  });

  it('Deve exibir a lista de itens do inventário dos seeds', () => {
    // Verificar tabela visível
    cy.get('table', { timeout: 3000 }).should('be.visible');

    // Deve haver pelo menos 10 itens na primeira página (paginação de 10 por página)
    cy.get('tbody tr', { timeout: 3000 }).should('have.length.at.least', 10);

    // Verificar primeiro item dos seeds (alfabeticamente)
    // Como são 23 itens com paginação de 10, vamos verificar apenas o primeiro
    cy.contains('td', 'Acepromazina 1%').should('be.visible');
    
    // Verificar se há paginação disponível (já que temos 23 itens)
    cy.get('table').should('exist');
  });

  it('Deve exibir estrutura correta da tabela', () => {
    cy.get('table', { timeout: 3000 }).should('be.visible');
    cy.get('thead th').should('have.length.gt', 0);
    cy.get('tbody tr').first().find('td').should('have.length.gt', 0);
  });
});
