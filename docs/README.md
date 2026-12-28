# Lado B | Portfólio de QA

**Gabriela Silva** · Testes manuais, testes de API e automação com Cypress

O Lado B é uma aplicação de estudo em que o usuário cria uma conta, faz login e acessa uma coleção fictícia de discos. Investiguei o que acontece com os dados desde o preenchimento do cadastro até o encerramento da sessão.

Uma das perguntas que orientou os testes foi **como saber se o sistema salvou exatamente o que digitei?** No [CT-004](docs/testes-manuais.md#ct-004), o formulário aceitava espaços antes e depois do nome. Ao comparar o campo com a requisição, vi que os espaços já tinham sido removidos. Repeti o cadastro diretamente no Postman e confirmei que a API também devolvia o nome sem os espaços externos.

## Documentação

| Documento | O que você encontra |
| --- | --- |
| [Regras de negócio](docs/regras-de-negocio.md) | 13 regras de cadastro, acesso e sessão, com as dúvidas levantadas durante a análise |
| [Testes manuais](docs/testes-manuais.md) | Casos de teste, massas, resultados observados na interface e verificações no Postman |
| [Bugs e investigações](docs/bugs.md) | Passos para reproduzir, evidências, hipóteses e critérios para repetir os testes |

## Como testei

- **Valores-limite.** Comparei nomes de 1, 2, 60 e 61 caracteres para verificar os dois extremos da regra de cadastro.
- **Partições de equivalência.** Separei nomes compostos apenas por espaços, nomes numéricos e formatos de e-mail válidos e inválidos.
- **Interface e API.** Usei a aba Network do navegador para conferir o que foi enviado e o Postman para testar o servidor sem passar pelo formulário.
- **Sessão.** Comparei a saída normal com uma tentativa de sair durante a atualização forçada da página. A diferença apareceu nas requisições registradas pelo navegador.

## Resultado da coleção no Postman

Na execução registrada da coleção **Lado B — Fluxo de autenticação**, as **95 verificações passaram**. Foram 5 iterações de 5 requisições, totalizando 25 requisições e nenhuma falha nas verificações.

O fluxo cobriu cadastro, login, consulta da sessão, logout e nova consulta após a saída. A [sequência de chamadas](docs/testes-manuais.md#postman) permite reproduzir esse percurso. O resultado se refere a essa coleção. A [automação de e-mail em Cypress](docs/bugs.md#automação) está em revisão.

## Executar localmente

Use Node.js 22.15 ou superior da série 22, ou Node.js 24, com npm. No terminal, abra a raiz do projeto e execute os comandos abaixo.

```sh
npm ci
npm start
```

Acesse [o Lado B local](http://127.0.0.1:3000). Selecione **Usar conta de teste** e depois **Entrar** para conhecer a coleção. Para testar o cadastro, escolha **Criar conta** e use um e-mail fictício inédito.

O servidor mantém as contas e as sessões em memória. Encerrar o processo com Ctrl+C apaga os dados criados durante a execução.

### Comandos de teste

| Comando | Finalidade |
| --- | --- |
| `npm run test:api` | Executar os testes da API com o executor nativo do Node.js |
| `npm run cy:open` | Escolher e acompanhar um teste no Cypress |
| `npm test` | Rodar os testes de interface no terminal |
| `npm run test:all` | Rodar os testes de API e, se passarem, os de interface |

Os comandos de teste iniciam um servidor próprio em uma porta livre. As contas criadas nesses testes ficam separadas das contas da sessão manual.

## Onde está o código

| Caminho | Conteúdo |
| --- | --- |
| `cypress/e2e/validacao-nome.cy.js` | Casos de nome e cenários de e-mail gerados a partir da massa de dados |
| `cypress/fixtures/cadastro.json` | Dados usados nos cenários de e-mail |
| `cypress/support/commands.js` | Comandos reutilizáveis de cadastro, login e verificação de mensagens |
| `tests/api.test.js` | Testes automatizados da API local |
| `public/app.js` e `server.js` | Formulários, coleção e rotas da aplicação |

Os casos deste estudo usam três dígitos, como `CT-001`. O plano inicial em `docs/casos-de-teste.md` usa dois, como `CT-01`. Os identificadores pertencem a séries diferentes.

A fonte DM Sans é distribuída sob a licença SIL Open Font License, disponível em `public/dm-sans-LICENSE.txt`.
