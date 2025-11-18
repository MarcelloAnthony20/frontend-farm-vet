/**
 * CT-FOR-004: Edição de Fornecedor Existente com Dados Válidos
 * 
 * Requisito: RF-FOR-02
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Edição bem-sucedida de um fornecedor existente,
 * modificando múltiplos campos com valores válidos
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "Farmacêutica Saúde Ltda" previamente cadastrado no sistema
 */

describe('CT-FOR-004: Edição de Fornecedor Existente com Dados Válidos', () => {
  const FORNECEDOR_ORIGINAL = {
    nome: 'Farmacêutica Saúde Ltda',
    cnpj: '34028316000103',
    telefone: '6733334444',
    email: 'contato@farmaceuticasaude.com.br'
  };

  const FORNECEDOR_EDITADO = {
    nome: 'Farmacêutica Saúde & Bem-Estar Ltda',
    cnpj: '34028316000103', // mantido
    telefone: '6799998888',
    email: 'vendas@farmaceuticasaude.com.br'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que o fornecedor original existe
    cy.request({
      method: 'POST',
      url: `${apiUrl}/fornecedores/add`,
      body: {
        nome: FORNECEDOR_ORIGINAL.nome,
        cnpj: FORNECEDOR_ORIGINAL.cnpj,
        telefone: FORNECEDOR_ORIGINAL.telefone,
        email: FORNECEDOR_ORIGINAL.email
      },
      failOnStatusCode: false
    });

    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 10000 }).should('be.visible');
  });

  it('Deve editar fornecedor, exibir mensagem de sucesso e verificar persistência das alterações', () => {
    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 20000 }).should('exist');

    // Localizar o fornecedor na listagem
    cy.contains('tr', FORNECEDOR_ORIGINAL.nome, { timeout: 10000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de opções (engrenagem)
        cy.get('.gear-btn').click();
      });

    // Clicar na opção "Editar" no menu
    cy.get('.action-menu').should('be.visible').within(() => {
      cy.get('.menu-item-edit').click();
    });

    // Verificar que o modal de edição foi aberto
    cy.get('.v-dialog').should('be.visible');
    cy.get('.supplier-form-dialog').should('be.visible');
    cy.contains('.dialog-title', /Editar Fornecedor/i).should('be.visible');

    // Verificar que os valores originais estão carregados
    cy.get('.v-dialog').within(() => {
      cy.get('input').eq(0).should('have.value', FORNECEDOR_ORIGINAL.nome);
      cy.get('input').eq(1).should('have.value', FORNECEDOR_ORIGINAL.telefone);
      cy.get('input').eq(2).should('have.value', FORNECEDOR_ORIGINAL.email);
      
      // CRITÉRIO 3: Verificar que o CNPJ está desabilitado (não editável)
      cy.get('input').eq(3).should('be.disabled');
      cy.get('input').eq(3).should('have.value', FORNECEDOR_ORIGINAL.cnpj);
    });

    // Alterar os campos
    cy.get('.v-dialog').within(() => {
      // Alterar o Nome
      cy.get('input').eq(0).clear().type(FORNECEDOR_EDITADO.nome);
      
      // Alterar o Telefone
      cy.get('input').eq(1).clear().type(FORNECEDOR_EDITADO.telefone);
      
      // Alterar o Email
      cy.get('input').eq(2).clear().type(FORNECEDOR_EDITADO.email);
      
      // Clicar no botão "ATUALIZAR"
      cy.contains('button', 'ATUALIZAR').click();
    });

    // CRITÉRIO 1: Verificar mensagem de sucesso específica para edição
    cy.contains(/Fornecedor atualizado com sucesso|atualizado com sucesso/i, { timeout: 10000 })
      .should('be.visible');

    // CRITÉRIO 2: Verificar que o formulário foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar a lista atualizar
    cy.wait(1500);

    // CRITÉRIO 4: Verificar que os dados atualizados aparecem na lista principal
    cy.get('.suppliers-table, .empty-state', { timeout: 10000 }).should('exist');
    
    cy.get('body').then(($body) => {
      if ($body.find('.suppliers-table').length) {
        cy.get('.suppliers-table tbody').within(() => {
          // Verificar que o fornecedor com novo nome existe
          cy.contains('tr', FORNECEDOR_EDITADO.nome).should('be.visible').then(($row) => {
            // Verificar que todos os campos alterados refletem os novos valores
            expect($row.text()).to.include(FORNECEDOR_EDITADO.nome);
            expect($row.text()).to.include(FORNECEDOR_EDITADO.email);
          });

          // Verificar que o nome antigo não aparece mais
          cy.contains('tr', FORNECEDOR_ORIGINAL.nome).should('not.exist');
        });
      }
    });
  });

  it('Deve carregar valores editados ao reabrir o fornecedor', () => {
    // Localizar e abrir edição do fornecedor editado
    cy.contains('tr', FORNECEDOR_EDITADO.nome).within(() => {
      cy.get('.gear-btn').click();
    });
    
    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-edit').click();
    });

    // Verificar valores editados carregados corretamente
    cy.get('.v-dialog').within(() => {
      cy.get('input').eq(0).should('have.value', FORNECEDOR_EDITADO.nome);
      cy.get('input').eq(1).should('have.value', FORNECEDOR_EDITADO.telefone);
      cy.get('input').eq(2).should('have.value', FORNECEDOR_EDITADO.email);
      cy.get('input').eq(3).should('have.value', FORNECEDOR_EDITADO.cnpj);
    });
  });

  it('Deve manter CNPJ inalterado mesmo após edição', () => {
    // Abrir edição do fornecedor já editado
    cy.contains('tr', FORNECEDOR_EDITADO.nome).within(() => {
      cy.get('.gear-btn').click();
    });
    
    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-edit').click();
    });

    // Verificar que o CNPJ está presente e inalterado no formulário
    cy.get('.v-dialog').within(() => {
      cy.get('input').eq(3).should('be.disabled');
      cy.get('input').eq(3).should('have.value', FORNECEDOR_EDITADO.cnpj);
      
      // Fechar modal sem salvar
      cy.contains('button', /CANCELAR|FECHAR/i).click();
    });

    // Verificar que o CNPJ continua visível na listagem
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR_EDITADO.nome).within(() => {
        // Buscar CNPJ com ou sem formatação
        cy.get('td').eq(3).invoke('text').should('match', /34028316000103|34\.028\.316\/0001-03/);
      });
    });
  });
});
