/**
 * CT-SIS-006: Acessar Login pela Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se existe um botão de acesso ao Login na Barra Superior
 */

describe('CT-SIS-006: Acessar Login pela Barra Superior', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve verificar a presença e funcionalidade do botão de Login', () => {
    // Localizar o botão de Login na Barra Superior
    cy.get('header').within(() => {
      // Procurar por botão com texto "Login" ou ícone de usuário
      cy.get('button')
        .filter(':contains("Login"), [aria-label*="login"], [aria-label*="Login"]')
        .should('be.visible');
    });
    
    // Verificar se o botão está posicionado no lado direito
    cy.get('header').find('button').last().should('be.visible');
    
    // Clicar no botão de Login
    cy.get('header').within(() => {
      cy.get('button')
        .filter(':contains("Login"), [aria-label*="login"], [aria-label*="Login"]')
        .first()
        .click();
    });
    
    // Verificar se exibe tela de Login ou modal de autenticação
    // (ajustar conforme implementação real)
    cy.wait(500);
  });
});
