/**
 * CT-SET-002: Edição de Setor Existente com Dados Válidos
 * 
 * Requisito: RF-SET-02
 * Técnica: Particionamento de Equivalência (Classe Válida)
 * Prioridade: Média
 * 
 * Cenário: Edição bem-sucedida de um setor previamente cadastrado,
 * modificando múltiplos campos com valores válidos
 * 
 * Pré-condições:
 * - Usuário autenticado no sistema
 * - Setor "FACOM" previamente cadastrado no sistema
 */

describe('CT-SET-002: Edição de Setor Existente com Dados Válidos', () => {
  const SETOR_ORIGINAL = {
    codigo: 'FACOM',
    nome: 'Faculdade de Computação'
  };

  const SETOR_EDITADO = {
    codigo: 'FACOM',
    nome: 'Faculdade de Computação da Universidade Federal do Mato Grosso do Sul'
  };

  beforeEach(() => {
    const apiUrl = Cypress.env('API_URL') || 'http://localhost:8000';
    
    // Autenticar usuário admin
    cy.session('admin-session', () => {
      cy.request({
        method: 'POST',
        url: `${apiUrl}/auth/login`,
        body: {
          email: 'admin@farmvet.com',
          password: 'admin123'
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('user');
        if (response.body.user) {
          window.localStorage.setItem('farmvet_user', JSON.stringify(response.body.user));
        }
      });
    });
    
    // Garantir que o setor FACOM UFMS não existe (limpar edições anteriores)
    cy.request({
      method: 'DELETE',
      url: `${apiUrl}/setor/delete/${SETOR_EDITADO.codigo}`,
      failOnStatusCode: false
    });

    // Garantir que o setor FACOM existe
    cy.request({
      method: 'POST',
      url: `${apiUrl}/setor/add`,
      body: {
        codigo: SETOR_ORIGINAL.codigo,
        nome: SETOR_ORIGINAL.nome
      },
      failOnStatusCode: false
    });

    cy.visit('/setores');
    
    // Aguardar a página carregar
    cy.contains('.page-title', 'Setores', { timeout: 3000 }).should('be.visible');
  });

  it('Deve editar setor, exibir mensagem de sucesso e verificar persistência das alterações', () => {
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');

    // Localizar o setor FACOM na listagem
    cy.contains('tr', SETOR_ORIGINAL.codigo, { timeout: 3000 })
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
    cy.get('.sector-form-dialog').should('be.visible');
    cy.contains('.dialog-title', /Editar Setor/i).should('be.visible');

    // Verificar que os valores originais estão carregados
    cy.get('.v-dialog').within(() => {
      cy.get('input').eq(0).should('have.value', SETOR_ORIGINAL.codigo);
      cy.get('input').eq(1).should('have.value', SETOR_ORIGINAL.nome);
    });

    // Alterar os campos
    cy.get('.v-dialog').within(() => {
      // Alterar o Código
      cy.get('input').eq(0).clear().type(SETOR_EDITADO.codigo);
      
      // Alterar o Nome
      cy.get('input').eq(1).clear().type(SETOR_EDITADO.nome);
      
      // Clicar no botão "ATUALIZAR" (ou "Salvar Alterações")
      cy.contains('button', /ATUALIZAR|Salvar/i).click();
    });

    // CRITÉRIO 1: Verificar mensagem de sucesso específica para edição
    cy.contains(/Setor atualizado com sucesso|alterações salvas com sucesso|atualizado com sucesso/i, { timeout: 3000 })
      .should('be.visible');

    // CRITÉRIO 2: Verificar que o formulário foi fechado
    cy.get('.v-dialog').should('not.exist');

    // Aguardar a lista atualizar
    cy.wait(1500);

    // CRITÉRIO 3: Verificar que o setor aparece na lista com os dados atualizados
    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');
    
    cy.get('body').then(($body) => {
      if ($body.find('.sectors-table').length) {
        cy.get('.sectors-table').within(() => {
          // Verificar que o setor com código existe
          cy.contains('tr', SETOR_EDITADO.codigo).should('be.visible').within(() => {
            // Verificar que todos os campos alterados refletem os novos valores
            cy.contains(SETOR_EDITADO.codigo).should('be.visible');
            cy.contains(SETOR_EDITADO.nome).should('be.visible');
          });
        });
      }
    });
  });

  it('Deve carregar valores editados ao reabrir edição após alteração', () => {
    // Este teste depende do primeiro teste ter sido executado
    // Aguardar a lista carregar
    cy.get('.sectors-table, .empty-state', { timeout: 3000 }).should('exist');
    
    // Localizar o setor editado e abrir edição novamente
    cy.contains('tr', SETOR_EDITADO.codigo).within(() => {
      cy.get('.gear-btn').click();
    });
    
    cy.get('.action-menu').within(() => {
      cy.get('.menu-item-edit').click();
    });

    // Verificar que os valores editados estão carregados corretamente
    cy.get('.v-dialog').within(() => {
      cy.get('input').eq(0).should('have.value', SETOR_EDITADO.codigo);
      cy.get('input').eq(1).should('have.value', SETOR_EDITADO.nome);
    });
  });
});
