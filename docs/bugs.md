[Lado B](../README.md) / Bugs e investigações · [Regras](regras-de-negocio.md) · [Testes manuais](testes-manuais.md)

# Bugs e investigações

| Registro | O que aconteceu | Situação |
| --- | --- | --- |
| [BUG-001](#logout) | A coleção continuou acessível ao sair e atualizar a página ao mesmo tempo | Observado manualmente, causa em investigação |
| [INV-001](#divergência) | O cadastro com espaço no e-mail teve resultados diferentes no Cypress e na interface | Pendente de reprodução com a mesma entrada |
| [AUT-001 a AUT-005](#automação) | Problemas nos comandos, dados e verificações do Cypress | Identificados na automação, correção pendente |
| [Critérios de aceite](#critérios) | Nomes numéricos, espaços externos e endereço curto foram aceitos | Decisão de produto pendente |

Os IDs desta página organizam os relatos do estudo. Os resultados manuais, as falhas de teste e a leitura do código estão identificados separadamente.

## Logout

### BUG-001 — Sessão permanece ativa ao sair e forçar a atualização da página

**Regra** — RN012 · **Ambiente** — Aplicação local em `http://127.0.0.1:3000`

**Impacto** — Quem tenta sair e atualiza a página no mesmo instante pode continuar com a coleção aberta. Na execução relatada, não houve confirmação de que o servidor recebeu o pedido de saída.

#### Como reproduzir

1. Entrar com uma conta válida e aguardar a coleção.
2. Abrir **Network**, ativar **Preserve log** e filtrar por `/api/`.
3. Clicar em **Sair** e, no mesmo instante, forçar a atualização da página.
4. Conferir qual tela aparece ao terminar o carregamento.
5. Procurar `POST /api/logout` e `GET /api/session`. Registrar a ordem, os códigos HTTP e eventuais cancelamentos.

**Esperado** — Após uma saída concluída, a página deve exibir o login. Uma nova consulta à sessão deve retornar `401`.

**Obtido** — A coleção continuou acessível. Na aba Network apareceu a consulta de sessão, sem registro da requisição de logout.

#### Comparação dos cenários

| Ordem das ações | Observação |
| --- | --- |
| Clicar em **Sair** e aguardar | A sessão foi encerrada. Voltar e acessar a URL direta não restauraram o acesso |
| Forçar a atualização, aguardar e então clicar em **Sair** | A requisição de logout apareceu na aba Network |
| Clicar em **Sair** e atualizar simultaneamente | A sessão continuou ativa e apenas a consulta de sessão foi observada |

**Hipótese** — O recarregamento pode ter interrompido o clique ou a saída antes do envio. O registro disponível não demonstra que o servidor tenha respondido `204` e mantido a sessão ativa.

**Como concluir o reteste** — Repetir o cenário e guardar a sequência das chamadas sem expor cookies. Se o logout retornar `204` e a mesma sessão ainda retornar `200`, investigar a invalidação no servidor. Se a chamada estiver ausente ou cancelada, investigar o tratamento do clique durante a navegação.

## Divergência

### INV-001 — Cadastro de e-mail com espaço interno durante a automação

**Regra** — RN002 · **Casos** — CT-013 e CT-014

1. Usar nome e senha válidos com o endereço `luciana silva@exemple.com`.
2. Tentar o cadastro manual e repetir o cenário no Cypress em ambiente limpo.
3. Antes de enviar, comparar o valor do campo com o da massa. Se houver `POST /api/register`, conferir o e-mail do corpo e o status da resposta.

**Esperado** — Exibir “Informe um e-mail válido.” e impedir o envio do cadastro.

**Relato da execução** — No Cypress, a mensagem de erro não apareceu e houve relato de criação de contas. Na tentativa manual, o cadastro com espaço interno foi bloqueado. CT-013 e CT-014 usavam o mesmo endereço, embora o segundo devesse verificar um domínio sem ponto.

**Verificação complementar** — Em uma execução isolada da rotina de cadastro de `server.js`, com a requisição simulada em memória, `luciana silva@exemple.com` e `luciana.silva@example` retornaram `400`. O teste direto não mostra qual valor o navegador enviou na execução original.

**O que falta confirmar** — Após ajustar o comando de preenchimento, capturar o valor no campo e a requisição da mesma tentativa. Se não houver requisição, verificar a mensagem do formulário. Se houver `201`, conferir se o corpo contém exatamente o endereço inválido antes de atribuir a falha à aplicação.

## Automação

### Falhas observadas e revisão do código

A execução de e-mail apresentou falhas em CT-013 a CT-016. Depois de incluir uma verificação do valor digitado, foi relatada falha em todos os casos. A revisão abaixo descreve o estado dos arquivos locais. As sugestões ainda precisam ser aplicadas e testadas.

| ID | Arquivo e caso | Evidência | Ajuste e critério de reteste |
| --- | --- | --- | --- |
| AUT-001 | `commands.js`, comando `cy.cadastro` | O comando digita o e-mail duas vezes antes de comparar o campo com o valor original | Digitar uma única vez e verificar se o valor final é idêntico à massa |
| AUT-002 | `validacao-nome.cy.js`, CT-007 | O teste tenta atribuir um novo valor ao e-mail declarado como `const` no bloco externo | Criar um e-mail local e único dentro do caso. Verificar o cadastro com 60 caracteres e o retorno `201` |
| AUT-003 | `cadastro.json`, CT-011 e CT-014 | CT-011 usa `exemple.com` sem o próprio `@`. CT-014 repete o endereço com espaço de CT-013 | Usar `@example.com` e `luciana.silva@example`, respectivamente. Confirmar que cada entrada isola um defeito |
| AUT-004 | `cadastro.json` e `commands.js`, CT-015 | A massa deixa todos os dados vazios e o Cypress interrompe a execução ao tentar `.type('')` | Fornecer nome e senha válidos, deixar apenas o e-mail sem digitar e conferir “Informe seu e-mail.” |
| AUT-005 | `validacao-nome.cy.js`, CT-016 | O laço espera erro de formato e nenhuma chamada para todas as linhas, inclusive a de e-mail válido | Separar o cenário positivo, gerar e-mail inédito e verificar `201` e a volta ao login |

Os arquivos estão em `cypress/support/`, `cypress/e2e/` e `cypress/fixtures/`. A [tabela de reprodução](testes-manuais.md#e-mail) traz um exemplo por cenário.

## Critérios

### Comportamentos que dependem de uma decisão de produto

| Referência | Comportamento observado | Pergunta para definir o aceite |
| --- | --- | --- |
| RN001 · CT-003 | O cadastro com `12345` foi permitido | O nome precisa ter pelo menos uma letra? |
| RN001 · CT-004 | O formulário aceitou espaços externos e a resposta trouxe o nome sem eles | O sistema deve remover esses espaços automaticamente ou pedir correção? |
| RN002 | O endereço `g@com.br` foi aceito | A validação deve se limitar ao formato ou exigir confirmação do endereço? |

Na verificação em memória da API, `12345` e `g@com.br` resultaram em `201` em cadastros separados. O nome com espaços externos também retornou `201` e veio como `Gabriela`. A classificação desses comportamentos depende dos critérios de aceite definidos para o produto.
