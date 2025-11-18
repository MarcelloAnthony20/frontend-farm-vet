/**
 * CT-SIS-001: Verificar Presença da Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Lateral está presente na interface do sistema
 */

describe('CT-SIS-001: Verificar Presença da Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve verificar a presença da Barra Lateral na interface', () => {
    // Verificar se a Barra Lateral está visível no lado esquerdo da tela
    cy.get('nav').should('be.visible');
    
    // Verificar se a Barra Lateral contém links para as seções do sistema
    cy.get('nav').within(() => {
      cy.contains('Dashboard').should('be.visible');
      cy.contains('Movimentação').should('be.visible');
      cy.contains('Inventário').should('be.visible');
      cy.contains('Fornecedores').should('be.visible');
      cy.contains('Setores').should('be.visible');
      cy.contains('Desativados').should('be.visible');
      cy.contains('Relatórios').should('be.visible');
    });
  });
});
