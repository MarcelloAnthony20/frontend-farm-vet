describe('Formulário de Edição', () => {
    beforeEach(() => {
      
      cy.visit('/inventario/editar/1'); 
    });
  
    it('Deve editar e salvar os campos do formulário', () => {
      
      cy.get('[data-testid="name-field"] input')
        .clear()
        .type('Novo Nome do Item');
  
      
      cy.get('[data-testid="minimum-stock-field"] input')
        .clear()
        .type('100');
  
      
      cy.get('[data-testid="unit-field"]').click();
      cy.get('.v-list-item').contains('AM 10.00 ML').click();
  
  
      cy.get('[data-testid="group-field"]').click();
      cy.get('.v-list-item').contains('Medicamento humano').click();
  
      
      cy.get('[data-testid="controlled-switch"]').click();
  
     
      cy.get('[data-testid="submit-button"]').click();
  
     
      cy.get('.v-alert').should('contain', 'Alterações salvas com sucesso!');
    });
  });
  