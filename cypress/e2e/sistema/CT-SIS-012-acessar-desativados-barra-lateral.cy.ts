/**
 * CT-SIS-012: Acessar Desativados pela Barra Lateral
 * 
 * Requisito: RF-SIS-01
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se a seção Desativados pode ser acessada pela Barra Lateral
 */

describe('CT-SIS-012: Acessar Desativados pela Barra Lateral', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Deve acessar Desativados pela Barra Lateral', () => {
    // Na Barra Lateral, localizar e clicar no link "Desativados"
    cy.get('nav').contains('Desativados').click();
    
    // Aguardar o carregamento da página
    cy.wait(500);
    
    // Verificar se navegou para a página de Desativados
    cy.url().should('include', '/desativados');
    
    // Verificar se o link Desativados está destacado na Barra Lateral
    cy.get('nav').contains('Desativados').should('be.visible');
    
    // Verificar se o select com opções é exibido
    cy.get('div[role="combobox"]').should('exist');
    
    // Verificar se a opção "Inventário" está selecionada por padrão
    cy.get('div[role="combobox"]').should('contain.text', 'Inventário');
    
    // Verificar se a lista de itens desativados é exibida
    cy.get('table').should('exist');
  });
});
