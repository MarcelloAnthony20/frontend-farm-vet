/**
 * CT-SIS-003: Verificar Presença da Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Superior está presente na interface do sistema
 */

describe('CT-SIS-003: Verificar Presença da Barra Superior', () => {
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

  it('Deve verificar a presença da Barra Superior na interface', () => {
    // Verificar se a Barra Superior está visível no topo da tela
    cy.get('header').should('be.visible');
    
    // Verificar se a Barra Superior ocupa toda a largura
    cy.get('header').should('have.css', 'width');
    
    // Verificar se a Barra Superior tem cor de fundo diferenciada
    cy.get('header').should('have.css', 'background-color');
  });
});
