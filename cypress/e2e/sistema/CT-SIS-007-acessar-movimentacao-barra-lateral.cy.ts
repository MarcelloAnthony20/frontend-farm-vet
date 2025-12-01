/**
 * CT-SIS-007: Acessar Movimentação pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Movimentação pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-007: Acessar Movimentação pela Barra Lateral', () => {
  beforeEach(() => {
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
    cy.visit('/');
  });

  it('Deve acessar Movimentação pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Movimentação"
    cy.get('nav').contains('Movimentação').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Movimentação
    cy.url().should('include', '/movimentacao');
    
    // Verificar se a listagem ou interface de movimentações é exibida
    cy.get('body').should('exist');
  });
});
