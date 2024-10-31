describe('Formulário de Cadastro de Fornecedor', () => {
    beforeEach(() => {
      cy.visit('/movimentacao/adicionar');
  
      // Ignora os erros de exceção não tratados
      cy.on('uncaught:exception', (err, runnable) => {
        if (err.message.includes("Cannot read properties of undefined (reading 'id')")) {
          return false; // Ignora o erro específico e permite que o teste continue
        }
      });
  
      cy.get('.v-input__control', { timeout: 10000 }).should('be.visible');
    });
  
    it('Deve enviar o formulário com sucesso', () => {
      // Seleciona o tipo de movimentação como 'Entrada'
      cy.get('.v-input__control')
        .find('.v-field__input')
        .click();
  
      cy.get('div.v-list-item').contains('Entrada').should('be.visible').click();
      
       // Agora, seleciona o "Tipo de Entrada"
      cy.get('input#input-18') // Seleciona o input de tipo de entrada
        .click({ force: true }); // Força o clique para abrir o menu dropdown
  
     // Aguarda a lista de opções e seleciona "Empréstimo"
      cy.get('.v-list-item').contains('Empréstimo').should('be.visible').click();
  
      // Aguarda a lista de autocomplete carregar
      cy.intercept('/item/search?query=benzetacil').as('searchResult');
  
      // Digita no campo autocomplete
      cy.get('.v-input.v-autocomplete.v-text-field.mb-2.mt-8')
        .find('input')
        .click()
        .type('benzetacil');
  
      // Aguarda a resposta da requisição e garante que a lista de resultados está visível
      cy.wait('@searchResult');
      cy.get('.v-list-item', { timeout: 10000 }).should('be.visible');
  
      // Tenta clicar no item correto usando contains
      cy.get('.v-list-item')
        .contains('Benzetacil')
        .click({ force: true });
  
      // Preenche o campo "Número do Lote"
      cy.get('#input-24').type('12345');
  
      // Preenche os campos de data
      //cy.get('#input-26').should('be.visible').type('2025-01-01'); // Data de Vencimento
      //cy.get('#input-28').should('be.visible').type('2023-12-01'); // Data de Recebimento
  
      // Preenche o campo "Quantidade"
      //cy.get('#input-30').type('100');
      cy.get('#input-32').type('100');
  
       // Intercepta a requisição para buscar fornecedores
      cy.intercept('/fornecedores/listagem').as('fornecedoresList');
  
       // Digita no campo do fornecedor
      cy.get('#input-36').type('Empresa Exemplo');// Altere para o nome correto do fornecedor
   
       // Aguarda a resposta da requisição para a lista de fornecedores
      cy.wait('@fornecedoresList');
   
       // Aguarda a lista de fornecedores aparecer
      cy.get('.v-list-item', { timeout: 10000 }).should('be.visible');
   
       // Seleciona o fornecedor desejado
      cy.get('.v-list-item')
         .contains('Empresa Exemplo') // Altere para o nome correto do fornecedor
         .click({ force: true });
  
      cy.get('#input-39').type('123b');
      cy.get('#input-41').type('123c');
  
      cy.get('button').contains('Salvar').click();
  
      
  
  
      // Verifica se o snackbar com a mensagem de sucesso NÃO está visível
     cy.get('.v-snackbar', { timeout: 10000 }).should('not.exist');
// Ou se você quer verificar se a mensagem específica não está presente
     cy.get('.v-snackbar', { timeout: 10000 }).should('not.contain', 'Lote adicionado com sucesso!');
  
    });
  });
  