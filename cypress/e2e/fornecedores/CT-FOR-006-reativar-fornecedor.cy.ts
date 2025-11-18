/**
 * CT-FOR-006: Reativação de Fornecedor
 * 
 * Requisito: RF-FOR-04
 * Técnica: Teste de Funcionalidade
 * Prioridade: Média
 * 
 * Cenário: Reativação bem-sucedida de um fornecedor previamente desativado
 * através da interface de desativados, com confirmação de modal e verificação
 * de retorno à lista principal
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Fornecedor "FAMEZ" previamente cadastrado e desativado
 * 
 * Critérios de Aceitação:
 * 1. Modal de confirmação é exibido ao clicar em "Reativar"
 * 2. Ao confirmar, mensagem de sucesso é exibida
 * 3. Fornecedor é removido da lista de desativados
 * 4. Fornecedor reaparece na listagem principal de fornecedores ativos
 */

describe('CT-FOR-006: Reativação de Fornecedor', () => {
  const FORNECEDOR = {
    nome: 'FAMEZ',
    cnpj: '60701190000104',
    telefone: '6733335555',
    email: 'contato@famez.br'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Garantir que o fornecedor existe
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

    // Desativar o fornecedor para garantir que está inativo
    cy.request({
      method: 'DELETE',
      url: `${apiUrl}/fornecedores/delete/${FORNECEDOR.cnpj}`,
      failOnStatusCode: false
    });

    // Navegar para a página de desativados
    cy.visit('/desativados');
    cy.contains('.page-title', 'Desativados', { timeout: 10000 }).should('be.visible');
    
    // Selecionar "Fornecedores" no dropdown
    cy.get('.type-select').click();
    cy.get('.v-overlay .v-list').should('be.visible');
    cy.get('.v-overlay .v-list-item').contains(/Fornecedores/i).click();
    
    // Aguardar a lista carregar
    cy.wait(1500);
  });

  it('Deve exibir modal de confirmação ao clicar em Reativar', () => {
    // Localizar o fornecedor na lista de desativados
    cy.get('.deactivated-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR.nome, { timeout: 10000 })
        .scrollIntoView()
        .should('be.visible')
        .within(() => {
          // Clicar no botão de reativar
          cy.get('.reactivate-btn').click();
        });
    });

    // CRITÉRIO 1: Verificar que o modal de confirmação foi aberto
    cy.get('.v-dialog').should('be.visible');
    cy.get('.reactivate-dialog').should('be.visible');
    
    // Verificar conteúdo do modal
    cy.get('.v-dialog').within(() => {
      cy.contains(/Reativar/i).should('be.visible');
      cy.contains(/Tem certeza/i).should('be.visible');
      cy.contains(/Fornecedor/i).should('be.visible');
    });
  });

  it('Deve cancelar reativação ao clicar em Cancelar no modal', () => {
    // Localizar e clicar em reativar
    cy.get('.deactivated-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR.nome).within(() => {
        cy.get('.reactivate-btn').click();
      });
    });

    // Verificar modal aberto
    cy.get('.v-dialog').should('be.visible');

    // Clicar em Cancelar
    cy.get('.v-dialog').within(() => {
      cy.contains('button', /CANCELAR/i).click();
    });

    // Verificar que o modal foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Verificar que o fornecedor ainda está na lista de desativados
    cy.get('.deactivated-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR.nome).should('be.visible');
    });
  });

  it('Deve reativar fornecedor, exibir mensagem de sucesso e verificar retorno à lista ativa', () => {
    // Localizar o fornecedor e clicar em reativar
    cy.get('.deactivated-table tbody').within(() => {
      cy.contains('tr', FORNECEDOR.nome).within(() => {
        cy.get('.reactivate-btn').click();
      });
    });

    // Verificar modal e confirmar reativação
    cy.get('.v-dialog').should('be.visible').within(() => {
      cy.contains('button', /REATIVAR/i).click();
    });

    // CRITÉRIO 2: Verificar mensagem de sucesso
    cy.contains(/Fornecedor reativado com sucesso|reativado com sucesso/i, { timeout: 10000 })
      .should('be.visible');

    // Verificar que o modal foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar atualização da lista
    cy.wait(1500);

    // CRITÉRIO 3: Verificar que o fornecedor foi removido da lista de desativados
    cy.get('body').then(($body) => {
      if ($body.find('.deactivated-table').length) {
        cy.get('.deactivated-table tbody').within(() => {
          cy.contains('tr', FORNECEDOR.nome).should('not.exist');
        });
      } else {
        // Se não há tabela, significa que a lista está vazia (correto)
        cy.get('.empty-state').should('be.visible');
      }
    });

    // CRITÉRIO 4: Navegar para fornecedores e verificar que está na lista ativa
    cy.visit('/fornecedores');
    cy.contains('.page-title', 'Fornecedores', { timeout: 10000 }).should('be.visible');

    // Aguardar a lista carregar
    cy.get('.suppliers-table, .empty-state', { timeout: 10000 }).should('exist');

    // Verificar que o fornecedor reativado aparece na lista
    cy.get('.suppliers-table').should('be.visible').within(() => {
      cy.contains('tr', FORNECEDOR.nome).should('be.visible').then(($row) => {
        expect($row.text()).to.include(FORNECEDOR.nome);
        expect($row.text()).to.include(FORNECEDOR.email);
      });
    });
  });
});
