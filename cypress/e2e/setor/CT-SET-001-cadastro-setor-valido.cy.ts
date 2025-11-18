/**
 * CT-SET-001: Cadastro de Setor Válido
 * 
 * Requisito: RF-SET-01
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Cadastro de um novo setor com todos os campos preenchidos com valores válidos
 * 
 * Pré-condição: Usuário autenticado no sistema
 */

describe('CT-SET-001: Cadastro de Setor Válido', () => {
  const SETOR_VALIDO = {
    codigo: 'FACOM',
    nome: 'Faculdade de Computação'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Tentar deletar o setor se já existir (para garantir estado limpo)
    cy.request({
      method: 'DELETE',
      url: `${apiUrl}/setor/delete/${SETOR_VALIDO.codigo}`,
      failOnStatusCode: false
    });
    
    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 10000 }).should('be.visible');
  });

  it('Deve cadastrar setor, exibir mensagem de sucesso, fechar formulário e verificar persistência', () => {
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 20000 }).should('exist');

    // Clicar no botão "Novo setor"
    cy.contains('button', /Novo setor/i).should('be.visible').click();

    // Verificar que o modal de cadastro foi aberto
    cy.get('.v-dialog').should('be.visible');
    cy.get('.sector-form-dialog').should('be.visible');
    cy.contains('.dialog-title', /Adicionar Setor/i).should('be.visible');

    // Preencher os campos dentro do modal
    cy.get('.v-dialog').within(() => {
      // Preencher o campo Código (primeiro input)
      cy.get('input').eq(0).clear().type(SETOR_VALIDO.codigo);
      
      // Preencher o campo Nome (segundo input)
      cy.get('input').eq(1).clear().type(SETOR_VALIDO.nome);
      
      // Clicar no botão "ADICIONAR" para salvar
      cy.contains('button', 'ADICIONAR').click();
    });

    // CRITÉRIO 1: Verificar mensagem de sucesso
    cy.contains(/Setor adicionado com sucesso|adicionado com sucesso/i, { timeout: 10000 }).should('be.visible');

    // CRITÉRIO 2: Verificar que o formulário foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar a lista atualizar
    cy.wait(1500);

    // CRITÉRIO 3: Verificar que o setor é visível na lista principal
    cy.get('.sectors-table, .empty-state', { timeout: 10000 }).should('exist');
    
    cy.get('body').then(($body) => {
      if ($body.find('.sectors-table').length) {
        cy.get('.sectors-table').within(() => {
          // Verificar que a linha com o código existe e é visível
          cy.contains('tr', SETOR_VALIDO.codigo).should('be.visible').within(() => {
            // CRITÉRIO 4: Verificar que todos os dados persistidos correspondem aos dados de entrada
            cy.contains(SETOR_VALIDO.codigo).should('be.visible');
            cy.contains(SETOR_VALIDO.nome).should('be.visible');
          });
        });
      }
    });
  });
});
