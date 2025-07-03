describe('I001 - Testes de Formulário de Adição de Item ao Inventário', () => {
  const FORM_ELEMENTS = {
    remedioControladoSwitch: () => cy.contains('label', 'Remédio Controlado').parent().find('input'),
    descricaoCompletaTextarea: () => cy.contains('label', 'Descrição Completa').parent().find('textarea'),
    descricaoComplementarTextarea: () => cy.contains('label', 'Descrição Complementar').parent().find('textarea'),
    legislacaoTextarea: () => cy.contains('label', 'Legislação/Regulamentação').parent().find('textarea'),
    observacaoTextarea: () => cy.contains('label', 'Observação').parent().find('textarea'),
    botaoSubmit: () => cy.get('button[type="submit"]'),
    mensagemSucesso: () => cy.contains('Item adicionado com sucesso!'),
  };
  const item_dados = {
    nome: 'Suplemento Animal Z',
    estoqueMinimo: '5',
    unidade: 'embalagem',
    codigoCatmat: '98765',
    descricaoCompleta: 'Descrição detalhada do Suplemento Animal Z para crescimento.',
    descricaoComplementar: 'Informações adicionais sobre a dosagem e uso do Suplemento Z.',
    legislacao: 'Instruções normativas do órgão regulador XYZ.',
    observacao: 'Manter em local seco e arejado.',
  };
  beforeEach(() => {
    cy.visit('/inventario/adicionar');
  });
  it('Preenche e tenta submeter o formulário sem preencher os campos obrigatórios', () => {
    // Preenchendo campos não obrigatórios
    FORM_ELEMENTS.descricaoCompletaTextarea().type(item_dados.descricaoCompleta);
    FORM_ELEMENTS.descricaoComplementarTextarea().type(item_dados.descricaoComplementar);
    FORM_ELEMENTS.legislacaoTextarea().type(item_dados.legislacao);
    FORM_ELEMENTS.observacaoTextarea().type(item_dados.observacao);
    // Interagindo com outros elementos não obrigatórios
    FORM_ELEMENTS.remedioControladoSwitch().check();
    // Tentativa de submissão
    FORM_ELEMENTS.botaoSubmit().click();
    // Asserção de que o formulário não foi enviado com sucesso (mensagem de sucesso não deve existir)
    FORM_ELEMENTS.mensagemSucesso().should('not.exist');
  });
});
