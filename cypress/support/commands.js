// Seletores independentes do CSS e da posição dos elementos na tela.
Cypress.Commands.add('porId', (id) => cy.get(`[data-cy="${id}"]`))

Cypress.Commands.add('preencherCadastro', ({ name, email, password, confirm = password }) => {
  cy.porId('name').type(name)
  cy.porId('email').type(email)
  cy.porId('password').type(password, { log: false })
  cy.porId('confirm').type(confirm, { log: false })
})

Cypress.Commands.add('entrar', ({ email, password }) => {
  cy.porId('email').clear().type(email)
  cy.porId('password').type(password, { log: false })
  cy.porId('submit').click()
})

Cypress.Commands.add('cadastro', (nome, email, senha, confirmarSenha) => {
    // Preencher os campos
   
    cy.get('[data-cy="name"]').type(nome)
    cy.get('[data-cy="email"]').type(email)
    cy.get('[data-cy="password"]').type(senha)
    cy.get('[data-cy="confirm"]').type(confirmarSenha)

     cy.get('[data-cy="email"]').type(email)
    cy.get('[data-cy="email"]').should('have.value', email)

    // Clicar no botão de cadastro
    cy.get('[data-cy="submit"]').click();
})

Cypress.Commands.add('mensagemErro', (campo, mensagem) => {
    cy.get(`[data-cy="${campo}-error"]`).should('be.visible').and('have.text', mensagem)
})

Cypress.Commands.add('login', (email,senha) => {
  cy.get('[data-cy="email"]').type(email);
  cy.get('[data-cy="password"]').type(senha);
  cy.get('[data-cy="submit"]').click();
})