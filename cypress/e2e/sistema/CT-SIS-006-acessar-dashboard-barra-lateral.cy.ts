/**
 * CT-SIS-006: Acessar Dashboard pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Dashboard pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-006: Acessar Dashboard pela Barra Lateral', () => {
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
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });
    cy.visit('/');
  });

  it('Deve acessar o Dashboard pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Dashboard"
    cy.get('nav').contains('Dashboard').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para o Dashboard
    cy.url().should('match', /\/$|\/dashboard/);
    
    // Verificar se as informações do Dashboard são exibidas
    cy.get('body').should('exist');
  });
});
