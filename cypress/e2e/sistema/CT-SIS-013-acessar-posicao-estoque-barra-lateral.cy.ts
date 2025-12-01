/**
 * CT-SIS-013: Acessar Posição de Estoque pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Posição de Estoque pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-013: Acessar Posição de Estoque pela Barra Lateral', () => {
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

  it('Deve acessar Posição de Estoque pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Posição de Estoque"
    cy.get('nav').contains('Posição de Estoque').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Posição de Estoque
    cy.url().should('include', '/estoque');
    
    // Verificar se a página carrega corretamente com dados de posição de estoque
    cy.get('table').should('exist');
  });
});
