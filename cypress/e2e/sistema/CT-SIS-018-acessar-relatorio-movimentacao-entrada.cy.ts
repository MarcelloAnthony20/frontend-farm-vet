/**
 * CT-SIS-018: Acessar Relatório de Movimentação de Entrada
 * 
 * Requisito: RF-SIS-01, RF-REL-02
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o Relatório de Movimentação de Entrada pode ser acessado e está funcional
 */

describe('CT-SIS-018: Acessar Relatório de Movimentação de Entrada', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar e verificar o Relatório de Movimentação de Entrada', () => {
    // Na Barra Lateral, expandir o menu "Relatórios"
    cy.get('nav').contains('Relatórios').click();
    cy.wait(500);
    
    // Localizar e clicar no link "Movimentação de Entrada"
    cy.get('nav').contains('Movimentação de Entrada').click();
    
    // Aguardar o carregamento do relatório
    cy.wait(1000);
    
    // Verificar se navegou para o relatório correto
    cy.url().should('include', '/relatorios');
    
    // Verificar se o relatório exibe as colunas especificadas
    cy.get('table').should('be.visible');
    cy.get('thead').within(() => {
      cy.contains('Nome').should('exist');
      cy.contains('Quantidade').should('exist');
      cy.contains('Lote').should('exist');
    });
    
    // Verificar se existem filtros disponíveis
    cy.contains('label', 'Data').should('exist');
    
    // Verificar se os botões de exportação estão presentes
    cy.contains('button', 'PDF').should('be.visible');
    cy.contains('button', 'Excel').should('be.visible');
  });
});
