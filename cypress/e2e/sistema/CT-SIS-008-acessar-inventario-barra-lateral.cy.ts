/**
 * CT-SIS-008: Acessar Inventário pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Inventário pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-008: Acessar Inventário pela Barra Lateral', () => {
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

  it('Deve acessar Inventário pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Inventário"
    cy.get('nav').contains('Inventário').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Inventário
    cy.url().should('include', '/inventario');
    
    // Verificar se a listagem de itens do inventário é exibida
    cy.get('table').should('exist');
    
    // Verificar se botões de ação estão visíveis
    cy.contains('button', 'Adicionar Item').should('be.visible');
  });
});
