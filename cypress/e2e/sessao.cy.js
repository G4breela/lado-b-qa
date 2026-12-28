import usuarios from '../fixtures/usuarios.json'
const { demo } = usuarios

describe('Sessão | RF05', () => {
  it('CT-18 | Mantém a coleção após recarregar a página', () => {
    cy.visit('/')
    cy.entrar(demo)
    cy.porId('welcome').should('be.visible')
    cy.getCookie('sid').should('have.property', 'httpOnly', true)
    cy.intercept('GET', '/api/session').as('sessao')
    cy.reload()
    cy.wait('@sessao').its('response.statusCode').should('eq', 200)
    cy.porId('welcome').should('have.text', 'Olá, Lia!')
  })

  it('CT-19 | Encerra a sessão e impede o retorno à coleção', () => {
    cy.visit('/')
    cy.entrar(demo)
    cy.intercept('POST', '/api/logout').as('sair')
    cy.porId('logout').click()
    cy.wait('@sair').its('response.statusCode').should('eq', 204)
    cy.porId('notice').should('have.text', 'Você saiu da sua conta.')
    cy.getCookie('sid').should('be.null')
    cy.visit('/#colecao')
    cy.porId('login').should('be.visible')
    cy.porId('welcome').should('not.exist')
  })

  it('CT-20 | Redireciona visitantes sem sessão ao login', () => {
    cy.intercept('GET', '/api/session').as('sessao')
    cy.visit('/#colecao')
    cy.wait('@sessao').its('response.statusCode').should('eq', 401)
    cy.location('hash').should('eq', '#entrar')
    cy.porId('login').should('be.visible')
  })
})
