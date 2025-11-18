/**
 * CT-SIS-017: Acessar Relatório de Posição de Estoque
 * 
 * Requisito: RF-SIS-01, RF-REL-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o Relatório de Posição de Estoque pode ser acessado e está funcional
 */

describe('CT-SIS-017: Acessar Relatório de Posição de Estoque', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar e verificar o Relatório de Posição de Estoque', () => {
    // Na Barra Lateral, expandir o menu "Relatórios"
    cy.get('nav').contains('Relatórios').click();
    cy.wait(500);
    
    // Localizar e clicar no link "Posição de Estoque"
    cy.get('nav').contains('Posição de Estoque').click();
    
    // Aguardar o carregamento do relatório
    cy.wait(1000);
    
    // Verificar se navegou para o relatório correto
    cy.url().should('include', '/relatorios');
    
    // Verificar se o relatório exibe as colunas especificadas
    cy.get('table').should('be.visible');
    cy.get('thead').within(() => {
      cy.contains('Nome').should('exist');
      cy.contains('Quantidade').should('exist');
      cy.contains('Unidade').should('exist');
    });
    
    // Verificar se existem filtros disponíveis
    cy.contains('label', 'Categoria').should('exist');
    cy.contains('label', 'Unidade').should('exist');
    
    // Verificar se os botões de exportação estão presentes
    cy.contains('button', 'PDF').should('be.visible');
    cy.contains('button', 'Excel').should('be.visible');
  });
});
