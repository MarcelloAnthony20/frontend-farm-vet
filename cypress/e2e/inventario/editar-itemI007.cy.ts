describe('I007 - Formulário de Edição de Item do Inventário', () => {
  const id_editar = '14'; // adicione o id do item que deseja editar
  const elementos_da_tabela = {
    nomeItemInput: () => cy.get('[data-testid="name-field"] input'),
    estoqueMinimoInput: () => cy.get('[data-testid="minimum-stock-field"] input'),
    unidadeDropdown: () => cy.get('[data-testid="unit-field"]'),
    opcaoUnidade: (unidade) => cy.get('.v-list-item').contains(unidade),
    grupoDropdown: () => cy.get('[data-testid="group-field"]'),
    opcaoGrupo: (grupo) => cy.get('.v-list-item').contains(grupo),
    remedioControladoSwitch: () => cy.get('[data-testid="controlled-switch"]'),
    botaoSalvar: () => cy.get('[data-testid="submit-button"]'),
    alertaSucesso: () => cy.get('.v-alert').contains('Alterações salvas com sucesso!'),
  };
  const ITEM_DATA_EDITADO = {
    nome: 'Novo Nome do Item',
    estoqueMinimo: '100',
    unidade: 'AM 10.00 ML',
    grupo: 'Medicamento humano',
    remedioControlado: true,
  };
  beforeEach(() => {
    cy.visit(`/inventario/editar/${id_editar}`);
  });
  it('Deve editar e salvar os campos do formulário com sucesso', () => {
    // Edita o nome do item
    elementos_da_tabela.nomeItemInput().clear().type(ITEM_DATA_EDITADO.nome);
    // Edita o estoque mínimo
    elementos_da_tabela.estoqueMinimoInput().clear().type(ITEM_DATA_EDITADO.estoqueMinimo);
    // Seleciona a unidade
    elementos_da_tabela.unidadeDropdown().click();
    elementos_da_tabela.opcaoUnidade(ITEM_DATA_EDITADO.unidade).click();
    // Seleciona o grupo
    elementos_da_tabela.grupoDropdown().click();
    elementos_da_tabela.opcaoGrupo(ITEM_DATA_EDITADO.grupo).click();
    // Marca/desmarca o switch de remédio controlado
    if (ITEM_DATA_EDITADO.remedioControlado) {
      elementos_da_tabela.remedioControladoSwitch().click();
    } else {
      elementos_da_tabela.remedioControladoSwitch().click(); // Se já estiver marcado, desmarca
    }
    // Salva as alterações
    elementos_da_tabela.botaoSalvar().click();
    // Verifica a mensagem de sucesso
    elementos_da_tabela.alertaSucesso().should('be.visible');
  });
});
