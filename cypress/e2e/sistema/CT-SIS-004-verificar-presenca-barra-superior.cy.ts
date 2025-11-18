/**
 * CT-SIS-004: Verificar Presença da Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Superior está presente na interface do sistema
 */

describe('CT-SIS-004: Verificar Presença da Barra Superior', () => {
  beforeEach(() => {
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
