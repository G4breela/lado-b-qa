declare namespace Cypress {
  interface Chainable {
    porId(id: string): Chainable<JQuery<HTMLElement>>
    preencherCadastro(user: { name: string, email: string, password: string, confirm?: string }): Chainable<void>
    entrar(user: { email: string, password: string }): Chainable<void>
  }
}
