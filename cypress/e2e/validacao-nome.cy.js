import { cadastro } from '../fixtures/cadastro.json'

describe('RN001 - Validação do campo Nome', () => {
    const email = `user${Date.now()}@example.com`;
    const senha = 'Senha1234'; 
    beforeEach(() => {
        cy.visit('/');;
        cy.get('[data-cy="switch"]').click()
        cy.intercept('POST', '/api/register').as('cadastro')
  })
        it('CT-001 - Validar cadastro com nome de apenas um caractere', () => {
        
            cy.cadastro('T', email, senha, senha)
            // Validar a mensagem de erro
            cy.mensagemErro('name', 'Informe um nome de 2 a 60 caracteres.')
            cy.get('@cadastro.all').should('have.length', 0)
            // Garantir que a conta não foi criada
            cy.get('[data-cy="switch"]').click();
            cy.login(email,senha);
            cy.get('[data-cy="notice"]').should('be.visible').and('have.text', 'E-mail ou senha incorretos.');
        });

        it('CT-002 Validar cadastro com nome com dois espaços', () => { 

            cy.cadastro(' '.repeat(2), email , senha , senha);
            // Validar a mensagem de erro
            cy.mensagemErro('name', 'Informe um nome de 2 a 60 caracteres.');
            cy.get('@cadastro.all').should('have.length', 0);

        })

        it(`CT-005 Validar cadastro com nome superior a 60 caracteres`, () => {
            cy.cadastro('G'.repeat(61), email, senha, senha);
            cy.mensagemErro('name', 'Informe um nome de 2 a 60 caracteres.');
            cy.get('@cadastro.all').should('have.length', 0);
        })

        it(`CT-006 Validar cadastro do nome com dois caracteres:`, () => {
            cy.cadastro('Ta', email, senha, senha);
            cy.wait('@cadastro').its('response.statusCode').should('eq', 201);;
            cy.get('[data-cy="notice"]').should('be.visible').and('have.text', 'Conta criada! Entre com sua senha.')
            // Validar o redirecionamento
            cy.location('hash').should('eq', '#entrar');
            //valida se o e-mail cadastrado está preenchido no campo 
            cy.get('[data-cy="email"]').should('have.value', email)
        })

        it(`CT-007 Validar cadastro do nome com exatamente 60 caracteres:`, () => {
            email = `user${Date.now()+2}@example.com`;
            const nome = 'T'.repeat(60);
            cy.cadastro(nome, email,senha,senha);

            cy.wait('@cadastro').then(({ response }) => {
                expect(response.statusCode).to.eq(201);
                expect(response.body.name).to.eq(nome);
                expect(response.body.email).to.eq(email);
            });
            cy.get('[data-cy="notice"]').should('be.visible').and('have.text', 'Conta criada! Entre com sua senha.')

            // Validar o redirecionamento
            cy.location('hash').should('eq', '#entrar');
            //valida se o e-mail cadastrado está preenchido no campo 
            cy.get('[data-cy="email"]').should('have.value', email)
        })
   

        cadastro.forEach(usuario => {

            it(`${usuario.id.toUpperCase()} - ${usuario.descricao} - ${usuario.email}`, () => {

                cy.cadastro(
                    usuario.name,
                    usuario.email,
                    usuario.senha,
                    usuario.senha
                )
                
                cy.mensagemErro('email', 'Informe um e-mail válido.')
                
                cy.get('@cadastro.all').should('have.length', 0)
            })
        })
        

        
})