/**
 * CT-FOR-005: Desativação de Fornecedor
 * 
 * Requisito: RF-FOR-03
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Alta
 * 
 * Cenário: Desativação bem-sucedida de um fornecedor ativo através da interface,
 * com confirmação de modal e verificação de remoção da lista principal
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "FAMEZ Fornecimentos" previamente cadastrado e ativo
 * 
 * Critérios de Aceitação:
 * 1. Modal de confirmação é exibido ao clicar em "Desativar"
 * 2. Ao confirmar, mensagem de sucesso é exibida
 * 3. Fornecedor é removido da lista principal de fornecedores ativos
 * 4. Fornecedor aparece na página de desativados (/desativados) com tipo "Fornecedores"
 */

describe('CT-FOR-005: Desativação de Fornecedor', () => {
  const FORNECEDOR = {
    nome: 'FAMEZ',
    cnpj: '60701190000104',
    telefone: '6733335555',
    email: 'contato@famez.br'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que o fornecedor existe e está ativo
    cy.request({
      method: 'POST',
      url: `${apiUrl}/fornecedores/add`,
      body: {
        nome: FORNECEDOR.nome,
        cnpj: FORNECEDOR.cnpj,
        telefone: FORNECEDOR.telefone,
        email: FORNECEDOR.email
      },
      failOnStatusCode: false
    });

    cy.visit('/fornecedores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Fornecedores', { timeout: 10000 }).should('be.visible');
  });

  it('Deve exibir modal de confirmação ao clicar em Desativar', () => {
    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 20000 }).should('exist');

    // Localizar o fornecedor na listagem
    cy.contains('tr', FORNECEDOR.nome, { timeout: 10000 })
      .scrollIntoView()
      .should('be.visible')
      .within(() => {
        // Clicar no botão de opções (engrenagem)
        cy.get('.gear-btn').click();
      });

    // Clicar na opção "Desativar" no menu
    cy.get('.action-menu').should('be.visible').within(() => {
      cy.get('.menu-item-delete').click();
    });

    // CRITÉRIO 1: Verificar que o modal de confirmação foi aberto
    cy.get('.v-dialog').should('be.visible');
    
    // Verificar conteúdo do modal
    cy.get('.v-dialog').within(() => {
      cy.contains(/Desativar|Confirmar|Tem certeza/i).should('be.visible');
      cy.contains(/Fornecedor selecionado/i).should('be.visible');
    });
  });

  it('Deve cancelar desativação ao clicar em Cancelar no modal', () => {
    // Localizar o fornecedor e abrir menu
    cy.contains('tr', FORNECEDOR.nome).within(() => {
      cy.get('.gear-btn').click();
    });

    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-delete').click();
    });

    // Verificar modal aberto
    cy.get('.v-dialog').should('be.visible');

    // Clicar em Cancelar
    cy.get('.v-dialog').within(() => {
      cy.contains('button', /CANCELAR|NÃO/i).click();
    });

    // Verificar que o modal foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Verificar que o fornecedor ainda está na lista
    cy.get('.suppliers-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR.nome).should('be.visible');
    });
  });

  it('Deve desativar fornecedor, exibir mensagem de sucesso e verificar remoção da lista', () => {
    // Localizar o fornecedor e abrir menu
    cy.contains('tr', FORNECEDOR.nome).within(() => {
      cy.get('.gear-btn').click();
    });

    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-delete').click();
    });

    // Verificar modal e confirmar desativação
    cy.get('.v-dialog').should('be.visible').within(() => {
      cy.contains('button', /DESATIVAR|CONFIRMAR|SIM/i).click();
    });

    // CRITÉRIO 2: Verificar mensagem de sucesso
    cy.contains(/Fornecedor desativado com sucesso|desativado com sucesso/i, { timeout: 10000 })
      .should('be.visible');

    // Verificar que o modal foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar atualização da lista
    cy.wait(1500);

    // CRITÉRIO 3: Verificar que o fornecedor foi removido da lista principal
    cy.get('body').then(($body) => {
      if ($body.find('.suppliers-table').length) {
        cy.get('.suppliers-table tbody').within(() => {
          cy.contains('tr', FORNECEDOR.nome).should('not.exist');
        });
      }
    });

    // CRITÉRIO 4: Navegar para desativados e verificar que o fornecedor está lá
    cy.visit('/desativados');
    cy.contains('.page-title', 'Desativados', { timeout: 10000 }).should('be.visible');

    // Selecionar o tipo "Fornecedores" no dropdown usando a classe type-select
    cy.get('.type-select').click();
    cy.get('.v-overlay .v-list').should('be.visible');
    cy.get('.v-overlay .v-list-item').contains(/Fornecedores/i).click();

    // Aguardar a lista filtrada carregar
    cy.wait(2000);

    // Verificar que o fornecedor desativado aparece na lista
    cy.get('.deactivated-table').should('be.visible').within(() => {
      cy.contains('tr', FORNECEDOR.nome).should('be.visible').then(($row) => {
        expect($row.text()).to.include(FORNECEDOR.nome);
        expect($row.text()).to.include(FORNECEDOR.email);
      });
    });
  });
});
