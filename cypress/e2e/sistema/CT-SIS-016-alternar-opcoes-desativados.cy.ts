/**
 * CT-SIS-016: Alternar Opções em Desativados
 * 
 * Requisito: RF-SIS-01, RF-OFF-01, RF-OFF-02, RF-OFF-03, RF-OFF-04
 * Técnica: Teste de Funcionalidade
 * Prioridade: Essencial
 * 
 * Cenário: Verificar se o select de opções em Desativados está presente e funcional
 */

describe('CT-SIS-016: Alternar Opções em Desativados', () => {
  const OPCOES_DESATIVADOS = [
    'Inventário',
    'Setor',
    'Fornecedor'
  ];

  beforeEach(() => {
    cy.visit('/desativados');
  });

  it('Deve alternar entre as 3 opções em Desativados corretamente', () => {
    // Verificar se o sistema entra na opção "Inventário" por padrão
    cy.get('div[role="combobox"]').should('contain.text', 'Inventário');
    
    // Localizar o select de opções
    cy.get('div[role="combobox"]').should('be.visible');
    
    // Verificar se a lista de itens desativados é exibida
    cy.get('table').should('exist');
    
    // Verificar se todas as 3 opções estão presentes
    cy.get('div[role="combobox"]').click({ force: true });
    cy.wait(300);
    
    OPCOES_DESATIVADOS.forEach(opcao => {
      cy.get('.v-list-item').contains(opcao).should('exist');
    });
    
    // Selecionar "Setor"
    cy.get('.v-list-item').contains('Setor').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Setor');
    cy.get('table').should('exist');
    
    // Selecionar "Fornecedor"
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Fornecedor').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Fornecedor');
    cy.get('table').should('exist');
    
    // Retornar para "Inventário"
    cy.get('div[role="combobox"]').click({ force: true });
    cy.get('.v-list-item').contains('Inventário').click();
    cy.wait(500);
    cy.get('div[role="combobox"]').should('contain.text', 'Inventário');
    cy.get('table').should('exist');
  });
});
