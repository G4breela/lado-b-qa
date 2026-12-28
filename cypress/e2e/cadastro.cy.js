import usuarios from '../fixtures/usuarios.json'
const { demo, novo } = usuarios

describe('Cadastro | RF01 e RF02', () => {
  beforeEach(() => {
    // Sem resposta fixa, o intercept apenas observa a comunicação com a API local.
    cy.intercept('POST', '/api/register').as('cadastro')
    cy.visit('/')
    cy.porId('switch').click()
    cy.porId('register').should('be.visible')
  })

  it('CT-01 | Cadastra, confirma o contrato da API e entra com a nova conta', () => {
    const email = `nina+${crypto.randomUUID()}@example.com`
    cy.preencherCadastro({ ...novo, email })
    cy.porId('submit').click()

    cy.wait('@cadastro').then(({ request, response }) => {
      expect(request.body).to.deep.equal({ ...novo, email })
      expect(response.statusCode).to.equal(201)
      expect(response.body).to.deep.equal({ name: novo.name, email })
    })
    cy.porId('notice').should('have.text', 'Conta criada! Entre com sua senha.')
    cy.porId('email').should('have.value', email)
    cy.porId('password').should('have.value', '')
    cy.porId('password').type(novo.password, { log: false })
    cy.porId('submit').click()
    cy.porId('welcome').should('have.text', 'Olá, Nina!')
  })

  it('CT-02 | Aponta os quatro campos obrigatórios sem enviar o cadastro', () => {
    cy.porId('submit').click()
    cy.porId('name').should('have.focus')
    cy.porId('name-error').should('contain', 'Informe um nome')
    cy.porId('email-error').should('have.text', 'Informe seu e-mail.')
    cy.porId('password-error').should('have.text', 'Informe sua senha.')
    cy.porId('confirm-error').should('have.text', 'Confirme sua senha.')
    cy.get('@cadastro.all').should('have.length', 0)
  })

  const invalidos = [
    ['CT-03', 'Nome com espaços', { name: '   ' }, 'name', 'Informe um nome'],
    ['CT-04', 'E-mail sem domínio', { email: 'nina@' }, 'email', 'Informe um e-mail válido.'],
    ['CT-05', 'Senha com 7 caracteres', { password: 'Disco12' }, 'password', 'não atende'],
    ['CT-06', 'Senha sem número', { password: 'somelite' }, 'password', 'não atende'],
    ['CT-07', 'Senha sem letra', { password: '12345678' }, 'password', 'não atende'],
    ['CT-08', 'Confirmação diferente', { confirm: 'Discos13' }, 'confirm', 'As senhas não coincidem.']
  ]

  invalidos.forEach(([id, descricao, valores, campo, mensagem]) => {
    it(`${id} | ${descricao}`, () => {
      cy.preencherCadastro({ ...novo, ...valores })
      cy.porId('submit').click()
      cy.porId(campo).should('have.attr', 'aria-invalid', 'true')
      cy.porId(campo + '-error')
        .should('be.visible')
        .and('contain', mensagem)
      cy.get('@cadastro.all').should('have.length', 0)
    })
  })

  it('CT-09 | Bloqueia e-mail duplicado mesmo com letras maiúsculas', () => {
    cy.preencherCadastro({ ...novo, email: demo.email.toUpperCase() })
    cy.porId('submit').click()
    cy.wait('@cadastro').its('response.statusCode').should('eq', 409)
    cy.porId('notice').should('have.text', 'Este e-mail já está cadastrado.')
    cy.porId('register').should('be.visible')
  })
})
