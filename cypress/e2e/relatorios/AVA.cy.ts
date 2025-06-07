describe('teste', () => {
  beforeEach(() => {
    // Visita a página antes de cada teste
    cy.visit('localhost:3000/relatorios/estoque');
    // Garante que a chamada de API que busca os dados terminou antes de prosseguir
    cy.wait(1000); // Um 'wait' estático pode ajudar se os dados demoram a carregar.// O ideal seria usar cy.intercept() para aguardar a chamada de API.
  });

    it('avemaria ', () => {
      cy.get('.v-col-md-4.v-col-12').eq(0).click();


    });




});
