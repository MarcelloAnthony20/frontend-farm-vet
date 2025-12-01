/**
 * CT-SIS-014: Acessar Gerenciamento de Kit pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a funcionalidade de Gerenciamento de Kit está acessível pela Barra Lateral
 */

describe('CT-SIS-014: Acessar Gerenciamento de Kit pela Barra Lateral', () => {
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

  it('Deve acessar Gerenciamento de Kit pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Kit"
    cy.get('nav').contains('Kit').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Gerenciamento de Kit
    cy.url().should('include', '/kit');
    
    // Verificar se a página carregou
    cy.get('body').should('exist');
  });
});
