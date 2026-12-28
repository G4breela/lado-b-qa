import usuarios from '../fixtures/usuarios.json'
const { demo } = usuarios

describe('Login | RF03 e RF04', () => {
  beforeEach(() => cy.visit('/'))

  it('CT-10 | Entra com a conta de teste e recebe o perfil correto', () => {
    cy.intercept('POST', '/api/login').as('login')
    cy.porId('demo').click()
    cy.porId('email').should('have.value', demo.email)
    cy.porId('submit').click()
    cy.wait('@login').then(({ response }) => {
      expect(response.statusCode).to.equal(200)
      expect(response.body).to.deep.equal({ name: demo.name, email: demo.email })
    })
    cy.location('hash').should('eq', '#colecao')
    cy.porId('welcome').should('have.text', 'Olá, Lia!')
  })

  it('CT-11 | Exige e-mail e senha', () => {
    cy.porId('submit').click()
    cy.porId('email-error').should('be.visible').and('contain', 'Informe seu e-mail.')
    cy.porId('password-error').should('be.visible').and('contain', 'Informe sua senha.')
    cy.porId('email').should('have.focus')
  })

  it('CT-12 | Bloqueia e-mail malformado antes de chamar a API', () => {
    cy.intercept('POST', '/api/login').as('login')
    cy.entrar({ ...demo, email: 'lia.exemplo' })
    cy.porId('email-error').should('have.text', 'Informe um e-mail válido.')
    cy.get('@login.all').should('have.length', 0)
  })

  for (const [id, descricao, dados] of [
    ['CT-13', 'Senha incorreta', { password: 'Incorreta1' }],
    ['CT-14', 'Conta inexistente', { email: 'ausente@example.com' }]
  ]) {
    it(`${id} | ${descricao} retorna 401 sem abrir a coleção`, () => {
      cy.intercept('POST', '/api/login').as('login')
      cy.entrar({ ...demo, ...dados })
      cy.wait('@login').its('response.statusCode').should('eq', 401)
      cy.porId('notice').should('have.text', 'E-mail ou senha incorretos.')
      cy.porId('welcome').should('not.exist')
      cy.getCookie('sid').should('be.null')
    })
  }

  it('CT-15 | Mostra e oculta a senha sem alterar o conteúdo', () => {
    cy.porId('password').type(demo.password, { log: false }).should('have.attr', 'type', 'password')
    cy.porId('toggle-password').click()
    cy.porId('password').should('have.attr', 'type', 'text')
    cy.porId('toggle-password').click()
    cy.porId('password').should('have.attr', 'type', 'password')
    cy.porId('password').should('have.value', demo.password)
  })

  it('CT-16 | Recupera o login depois de uma indisponibilidade temporária', () => {
    // Stub somente da primeira tentativa. A próxima chega ao servidor.
    cy.intercept(
      { method: 'POST', url: '/api/login', times: 1 },
      {
        statusCode: 503,
        body: {}
      }
    ).as('indisponivel')
    cy.entrar(demo)
    cy.wait('@indisponivel').its('response.statusCode').should('eq', 503)
    cy.porId('notice').should('have.text', 'Serviço indisponível. Tente novamente.')
    cy.porId('submit').should('be.enabled').click()
    cy.porId('welcome').should('have.text', 'Olá, Lia!')
  })

  it('CT-17 | Mantém o login utilizável em uma tela de 375 px', () => {
    cy.viewport(375, 812)
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(375))
    cy.entrar(demo)
    cy.porId('welcome').should('be.visible')
    cy.porId('logout').should('be.visible')
  })
})
