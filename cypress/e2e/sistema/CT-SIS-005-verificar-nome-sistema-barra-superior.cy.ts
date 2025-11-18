/**
 * CT-SIS-005: Verificar Nome do Sistema na Barra Superior
 * 
 * Requisito: RF-SIS-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o nome do sistema "FarmVet" está exibido na Barra Superior
 */

describe('CT-SIS-005: Verificar Nome do Sistema na Barra Superior', () => {
  const NOME_SISTEMA = 'FarmVet';

  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve verificar se o nome "FarmVet" está exibido na Barra Superior', () => {
    // Verificar se o nome "FarmVet" está visível na Barra Superior
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
    
    // Verificar se o nome está claramente legível
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
    
    // Navegar para diferentes páginas e verificar se o nome permanece visível
    cy.contains('Inventário').click();
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
    
    cy.contains('Movimentação').click();
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
    
    cy.contains('Fornecedores').click();
    cy.get('header').contains(NOME_SISTEMA).should('be.visible');
  });
});
