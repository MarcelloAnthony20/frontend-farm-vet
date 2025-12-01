/**
 * CT-SIS-004: Verificar Nome do Sistema na Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o nome do sistema "FarmVet" está exibido na Barra Superior
 */

describe('CT-SIS-004: Verificar Nome do Sistema na Barra Superior', () => {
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

  it('Deve verificar se o nome "FARMVET" está exibido na Barra Superior', () => {
    const NOME_SISTEMA = 'FARMVET';
    
    // Verificar se o nome "FARMVET" está visível na Barra Superior
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
  });
});
