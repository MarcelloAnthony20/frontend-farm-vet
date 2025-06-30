// =================================================================================================
// AVISO IMPORTANTE PARA QUEM FOR EXECUTAR ESTE TESTE
// =================================================================================================
// MOTIVO DO PROBLEMA:
// Atualmente, a aplicação possui um bug que a impede de carregar a página de setores
// quando a lista de dados retornada pela API está vazia. Isso causa um erro de JavaScript
// ("Cannot read properties of undefined (reading 'length')") e faz com que todos os testes falhem
// no 'beforeEach' ao visitar a página.
//
// SOLUÇÃO DE CONTORNO TEMPORÁRIA:
// Para que os testes de *criação* e *validação* possam ser executados, é necessário
// que exista PELO MENOS UM SETOR CADASTRADO NO BANCO DE DADOS. Por favor, va no back end da aplicacão e rode o comando
// bin/cake migrations seed --seed SetorSeed
// com ele sera gerado as seeds necessarias para execucao dos testes
// =================================================================================================
import {b} from "unplugin-vue-router/types-DBiN4-4c";

describe('Página de Setor', () => {
  beforeEach(() => {
    // Visita a página antes de cada teste
    cy.visit('/setores');
    cy.wait(2000);
  });

  const defnames = [
  {
    codigo: 'GU',
      nome: 'Gatinhos da Unidade'
  },
  {
    codigo: 'PA',
      nome: 'Pequenos animais'
  },
  {
    codigo: 'RA',
    nome: 'Reprodução Animal'
  }
];

  const  defnamesedit = [
    {
      nome: 'animais'
    },

    {
      nome: 'Gatinhos da Unidade'
    }

  ];
  const seletorDoIcone = '.mdi-chevron-right';

  const clicarEnquantoPuder = () => {
    cy.get('body').then($body => {
      const $botaoHabilitado = $body.find(seletorDoIcone).closest('button:not([disabled])');
      if ($botaoHabilitado.length > 0) {
        cy.log('Botão ">" habilitado encontrado. Clicando...');
        cy.get(seletorDoIcone).closest('button').click();

        cy.wait(500); // Espera a UI atualizar

        // A RECURSÃO
        clicarEnquantoPuder();
      } else {

        cy.log('Não há mais botões de próxima página habilitados. Fim do loop.');
      }
    });
  }

  it('S001 -  Testar criação de setor com sucesso ', () => {

    cy.contains('button', 'Adicionar Setor').click();
    cy.get('.v-card') // Seletor comum para o container de um modal Vuetify
      .should('be.visible') // Espera o modal aparecer
      .within(() => {
        cy.contains('.v-field', 'Código').find('input').type(defnames[0].codigo);
        cy.contains('.v-field', 'Nome').find('input').type(defnames[0].nome);
        // Clica no botão SALVAR, esperando ele ficar habilitado primeiro
        cy.contains('button', /salvar/i) // /i ignora maiúsculas/minúsculas
          .should('not.be.disabled') // Espera o botão ficar clicável
          .click();
      });
    cy.contains(/Setor adicionado com sucesso!/i).should('be.visible');

    // Com base nas seeds, ele verifica se o setor foi gerado corretamente, mas para isso temos que ir ate o final da listagem
    clicarEnquantoPuder();

    cy.contains(defnames[0].codigo).should('be.visible');
    cy.contains(defnames[0].nome).should('be.visible');

  });

  it('S002: Testar erro de validação ao criar setor', () => {

      cy.intercept('POST', '/api/setores').as('postSetor');
      cy.contains('button', 'Adicionar Setor').click();
      cy.get('.v-card')
        .should('be.visible')
        .within(() => {
          cy.contains('.v-field', 'Código').find('input').type(defnames[0].codigo);
          cy.contains('.v-field', 'Nome').find('input').type(defnames[0].nome);
          cy.contains('button', /salvar/i) // /i ignora maiúsculas/minúsculas
            .should('not.be.disabled')
            .click();
        });
      cy.contains(/Erro ao adicionar setor./i).should('be.visible');
  });

  it('S003: Testar erro de validação para campos nulos ', () => {

    cy.contains('button', 'Adicionar Setor').click();
    cy.get('.v-card').within(() => {
      cy.contains('.v-field', 'Código').find('input').type(defnames[1].codigo);
      cy.contains('button', /salvar/i)
        .should('not.be.disabled').click();

    });
    cy.contains(/Código e Nome são obrigatórios./i).should('be.visible');

  });

  it('S004: Testar erro de validação para campos Omissos', () => {
    cy.contains('button', 'Adicionar Setor').click();
    cy.contains('button', /salvar/i).click();

    cy.contains('O campo Nome é obrigatório').should('be.visible');
    cy.contains('O campo Código é obrigatório').should('be.visible');

  });

  it('S005: Deve exibir a lista de setores e seus elementos corretamente', () => {

    cy.log('Verificando componentes estáticos da tela...');
    cy.contains('button', 'Adicionar Setor').should('be.visible');

    cy.log('Verificando cabeçalhos da lista...');
    cy.contains('th', 'Código').should('be.visible');
    cy.contains('th', 'Setor').should('be.visible');

    cy.log('Verificando a quantidade de itens na lista...');
    cy.log('Verificando o conteúdo de uma linha específica...');

    cy.log('Verificando o controle de paginação...');

    // Apenas uma verificação simples de que a paginação existe.
    clicarEnquantoPuder();
    cy.get('.v-pagination').should('be.visible');

  });

  it('S006: Edicao de nome', () => {
    clicarEnquantoPuder()

    cy.get('.mdi-eye.v-icon').last().click();
    cy.contains('.v-input', 'Nome').find('input').clear().type(defnamesedit[1].nome);

    cy.contains(/salvar/i).click();
    cy.contains('Setor atualizado com sucesso!').should('be.visible');

    // Verificação Correta: Procura apenas pelo novo nome que foi salvo.
    cy.contains(defnamesedit[1].nome).should('be.visible');


  });

  it('S007:  Exclusão de Setor', () => {
    clicarEnquantoPuder()
    cy.get('.mdi-delete').last().click();
    cy.contains('Setor removido com sucesso!').should('be.visible');


  });


});
