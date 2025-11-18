/**
 * CT-SIS-010: Acessar Fornecedores pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Fornecedores pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-010: Acessar Fornecedores pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar Fornecedores pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Fornecedores"
    cy.get('nav').contains('Fornecedores').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Fornecedores
    cy.url().should('include', '/fornecedores');
    
    // Verificar se o link Fornecedores está destacado na Barra Lateral
    cy.get('nav').contains('Fornecedores').should('be.visible');
    
    // Verificar se a listagem de fornecedores é exibida
    cy.get('table').should('exist');
    
    // Verificar se botões de ação estão visíveis
    cy.contains('button', 'Adicionar Fornecedor').should('be.visible');
  });
});
