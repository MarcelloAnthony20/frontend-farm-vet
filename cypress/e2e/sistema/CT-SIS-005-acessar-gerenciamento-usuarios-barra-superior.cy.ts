/**
 * CT-SIS-005: Acessar Gerenciamento de Usuários pela Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se existe um botão de acesso ao Gerenciamento de Usuários na Barra Superior
 */

describe('CT-SIS-005: Acessar Gerenciamento de Usuários pela Barra Superior', () => {
  const NOME_SISTEMA = 'FarmVet';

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

  it('Deve verificar o botão de Gerenciamento de Usuários na Barra Superior', () => {
    // Verificar se o botão de usuário está visível na Barra Superior
    cy.get('header').within(() => {
      cy.get('button').find('i.mdi-account-circle').should('exist');
    });
    
    // Clicar no botão para abrir o menu do usuário
    cy.get('header button').find('i.mdi-account-circle').click();
    
    // Verificar se o menu do usuário é exibido
    cy.get('.user-menu-card').should('be.visible');
    
    // Verificar se o botão "Configurações" está presente
    cy.contains('button', 'Configurações').should('be.visible');
    
    // Verificar se o botão "Sair" está presente
    cy.contains('button', 'Sair').should('be.visible');
  });
});
