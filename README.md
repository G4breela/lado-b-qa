<img align="right" src="public/vinyl.svg" width="152" alt="Mascote do Lado B">

# Lado B · Portfólio de QA

Uma coleção fictícia de discos para testar **cadastro, login e sessão**. O projeto acompanha o caminho dos dados desde o formulário até a resposta da API local e verifica o que acontece quando o serviço falha.

**20 cenários em Cypress** · **6 testes de API em Node.js** · **GitHub Actions**

[Plano e casos de teste](docs/casos-de-teste.md) · [Contrato da API](docs/api.md) · [Testes de interface](cypress/e2e) · [Testes de API](tests/api.test.js)

## Experimente

Use Node.js 22.15+ na série 22 ou Node.js 24, com npm. Na raiz do projeto, execute o comando abaixo. O site e os testes da API usam apenas módulos nativos do Node.js.

```sh
npm start
```

Abra [http://127.0.0.1:3000](http://127.0.0.1:3000), clique em **Usar conta de teste** e depois em **Entrar**. A conta fictícia é `lia@example.com` com senha `Vinil123`. Para testar o cadastro, clique em **Criar conta** e use outro e-mail fictício. Pare o servidor com Ctrl+C.

## Execute os testes

Na primeira execução, instale as dependências com `npm ci`. O Cypress precisa de acesso à internet para baixar seu executável. Os comandos de teste iniciam e encerram um servidor próprio em uma porta livre.

| Comando | Resultado esperado |
| --- | --- |
| `npm run test:api` | Executa os 6 testes de API, inclusive antes de instalar o Cypress |
| `npm run cy:open` | Abre o Cypress para acompanhar cada passo no navegador |
| `npm test` | Executa as três suítes de interface no terminal |
| `npm run test:all` | Executa a API e, em caso de sucesso, a interface |

Se o Cypress informar que o executável está ausente, execute `npx cypress install` e `npx cypress verify`. Para investigar uma falha, procure o ID do caso no [plano](docs/casos-de-teste.md) e abra a especificação correspondente em modo interativo.

## Decisões de teste

- **Fluxo completo** — o CT-01 cria uma conta, confere o corpo enviado e o status 201, depois entra com a mesma senha. Um cadastro que apenas exibe sucesso falharia no login.
- **Limite e partições de equivalência** — a senha de 7 caracteres é rejeitada, a de 8 é aceita e há cenários separados para ausência de letra ou de número.
- **Concorrência** — o API-03 dispara dois cadastros do mesmo e-mail em paralelo e exige exatamente um sucesso e um conflito, independentemente da ordem.
- **Recuperação** — o CT-16 simula um 503 apenas na primeira tentativa. Na segunda, o formulário deve enviar a solicitação ao servidor e abrir a coleção.
- **Repetibilidade** — cada teste começa com um navegador isolado. O CT-01 gera um e-mail único para poder ser repetido na mesma execução. Os seletores `data-cy` independem do estilo e os testes aguardam requisições ou mudanças visíveis na tela.

## Integração contínua

O [workflow](.github/workflows/qa.yml) contém dois jobs independentes. A cada push, pull request ou execução manual, o GitHub Actions roda os testes de API e de interface. Em falhas do Cypress, as capturas disponíveis ficam nos artefatos por 7 dias. Consulte a aba **Actions** para ver o resultado de cada execução.

## Escopo

Aplicação local de estudo. Use somente dados fictícios. Os usuários e as sessões ficam em memória e são apagados ao encerrar o servidor. A coleção contém três discos de exemplo. Não há envio de e-mail, recuperação de senha ou persistência em banco. O projeto requer um processo Node.js para atender às requisições da API.

A fonte DM Sans é distribuída com a [licença SIL Open Font License](public/dm-sans-LICENSE.txt).
