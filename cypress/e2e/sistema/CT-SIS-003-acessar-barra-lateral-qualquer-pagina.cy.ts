/**
 * CT-SIS-003: Acessar Barra Lateral de Qualquer Página
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a Barra Lateral está acessível de todas as páginas do sistema
 */

describe('CT-SIS-003: Acessar Barra Lateral de Qualquer Página', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve verificar a presença da Barra Lateral em todas as páginas', () => {
    // Página Dashboard
    cy.contains('Dashboard').click();
    cy.url().should('include', '/');
    cy.get('nav').should('be.visible');
    
    // Página Movimentação
    cy.contains('Movimentação').click();
    cy.url().should('include', '/movimentacao');
    cy.get('nav').should('be.visible');
    
    // Página Inventário - listagem
    cy.contains('Inventário').click();
    cy.url().should('include', '/inventario');
    cy.get('nav').should('be.visible');
    
    // Página Inventário - cadastro de item
    cy.visit('/inventario/adicionar');
    cy.get('nav').should('be.visible');
    
    // Página Fornecedores
    cy.contains('Fornecedores').click();
    cy.url().should('include', '/fornecedores');
    cy.get('nav').should('be.visible');
    
    // Página Fornecedores - adicionar
    cy.visit('/fornecedores/adicionar');
    cy.get('nav').should('be.visible');
    
    // Página Relatórios
    cy.contains('Relatórios').click();
    cy.wait(500);
    cy.get('nav').should('be.visible');
    
    // Página Desativados
    cy.contains('Desativados').click();
    cy.url().should('include', '/desativados');
    cy.get('nav').should('be.visible');
  });
});
