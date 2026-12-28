[Lado B](../README.md) / Testes manuais · [Regras](regras-de-negocio.md) · [Investigações](bugs.md)

# Testes manuais de cadastro, login e sessão

O objetivo foi verificar quando uma conta pode ser criada, quais dados chegam ao servidor e em que condições o usuário mantém ou perde o acesso à coleção.

| Etapa | Técnica | Evidência observada |
| --- | --- | --- |
| [Campo Nome](#nome) | Valores-limite e partições de equivalência | Mensagem, criação da conta e dados enviados |
| [Campo E-mail](#e-mail) | Variação de formato | Aceite ou bloqueio do cadastro |
| [Cadastro e login](#exploratórios) | Teste exploratório | Navegação, preenchimento e mensagens |
| [Sessão e coleção](#sessão) | Transição entre usuário autenticado e visitante | Requisições, acesso e saudação |
| [Postman](#postman) | Teste direto da API | Códigos HTTP e corpo das respostas |

## Preparação

1. Inicie a aplicação com `npm start` e abra [o ambiente local](http://127.0.0.1:3000).
2. Use uma sessão sem autenticação para os testes de cadastro e login. Para os testes de saída, entre antes na coleção.
3. Abra a aba **Network** nas ferramentas do navegador. Ative **Preserve log** ao investigar navegações e recarregamentos.
4. Para repetir os testes de cadastro, use um e-mail fictício novo a cada tentativa, por exemplo `qa001@example.com`. Isso evita que uma conta criada em outro caso interfira no resultado.

As massas de reprodução usam endereços de exemplo. Os casos com resultado **aprovado** produziram o comportamento esperado, inclusive quando o objetivo era bloquear o cadastro.

## Nome

**RN001** · Verificar os limites e o tratamento de espaços e números.

Em cada caso, clique em **Criar conta**, informe o nome indicado, preencha um e-mail inédito e use `Senha1234` nos dois campos de senha. Clique em **Criar conta** novamente. Confira a mensagem e a tela exibida. Se houver uma chamada a `POST /api/register`, compare a entrada com o corpo enviado e a resposta.

| Caso | Nome usado ou massa para reprodução | Resultado esperado | Resultado observado | Avaliação |
| --- | --- | --- | --- | --- |
| CT-001 | `G` | Bloquear por ter menos de 2 caracteres | Cadastro bloqueado com aviso de tamanho | Aprovado |
| CT-002 | Dois espaços, sem letras | Bloquear o nome vazio após remover os espaços | Cadastro bloqueado com aviso de tamanho | Aprovado |
| CT-003 | `12345` | A hipótese inicial era rejeitar um nome apenas numérico | A conta foi criada | Aguardando definição |
| [CT-004](#ct-004) | Dois espaços antes e depois de `Gabriela` | Verificar se os espaços seriam preservados, removidos ou rejeitados | A conta foi criada com o nome `Gabriela` | Comportamento identificado, critério em aberto |
| CT-005 | `Gabriela Fernanda de Oliveira Santos Almeida Costa Rodrigues Ferreira` | Bloquear por exceder 60 caracteres | Cadastro bloqueado com aviso de tamanho | Aprovado |
| CT-006 | `Ta`, 2 caracteres | Aceitar o limite inferior | Cadastro permitido | Aprovado |
| CT-007 | Letra `T` repetida 60 vezes | Aceitar o limite superior | Cadastro permitido | Aprovado |

O aviso de tamanho na versão atual é “Informe um nome de 2 a 60 caracteres.” A massa manual do CT-005 tem **69 caracteres**, contando os espaços. Para testar exatamente uma posição acima do limite, o cenário equivalente no Cypress e o API-003 usam **61**.

### CT-004

**Pergunta investigada** — Se o formulário deixa digitar espaços nas extremidades, eles ficam gravados no nome?

1. Digitei dois espaços, o nome Gabriela e mais dois espaços.
2. Enviei o cadastro e consultei a requisição na aba **Network**. O campo `name` já continha `Gabriela`, sem os espaços.
3. Conferi a resposta. O nome também veio sem espaços externos.
4. No Postman, enviei diretamente à API o nome com os espaços e um novo e-mail. Recebi `201` com o nome `Gabriela`.

A interface removeu os espaços antes do envio. A API também os removeu quando recebeu o valor diretamente. O teste esclareceu o comportamento das duas camadas. [A decisão de aceite continua registrada aqui](bugs.md#critérios).

## E-mail

**RN002** · Para cada linha, abra um novo cadastro, mantenha nome, senha e confirmação válidos e altere apenas o e-mail. Envie e observe se o formulário permite avançar.

| E-mail informado | Condição | Resultado manual |
| --- | --- | --- |
| `gabriela@` | Sem domínio | Bloqueado |
| `@exemplo.com` | Sem identificação antes do `@` | Bloqueado |
| `gabriela@exemplo` | Domínio sem ponto | Bloqueado |
| `gabriela@@exemplo.com` | Dois sinais de `@` | Bloqueado |
| `gabi silva@exemplo.com` | Espaço interno | Bloqueado |
| `gabriela@exemplo.com` | Formato de referência | Aceito |
| `g@com.br` | Identificação curta e domínio com ponto | Aceito. Falta definir se bastará validar o formato |

### Relação com CT-008 a CT-016

Esses identificadores vieram da massa do Cypress. A tabela abaixo registra como repetir cada cenário à mão. O resultado da execução automática não foi atribuído a uma execução manual.

| Caso | Dado para repetir manualmente | Resultado esperado |
| --- | --- | --- |
| CT-008 | `gabriela.example.com` | Rejeitar a ausência de `@` |
| CT-009 | `gabriela@.com` | Rejeitar o domínio iniciado por ponto |
| CT-010 | `gabriela@@example.com` | Rejeitar o segundo `@` |
| CT-011 | `@example.com` | Rejeitar a ausência de identificação |
| CT-012 | `gabriela@` | Rejeitar a ausência de domínio |
| CT-013 | `luciana silva@exemple.com` | Rejeitar o espaço interno |
| CT-014 | `luciana.silva@example` | Rejeitar o domínio sem ponto |
| CT-015 | Deixar apenas o e-mail vazio | Exibir “Informe seu e-mail.” |
| CT-016 | `gabriela.qa016@example.com`, inédito | Criar a conta e exibir o login com o e-mail preenchido |

Os exemplos de reprodução isolam uma condição por vez. O arquivo original contém diferenças descritas na [revisão da automação](bugs.md#automação).

## Exploratórios

### Cadastro e login

| Regra | Como repetir a verificação | O que foi observado |
| --- | --- | --- |
| RN003 | Usar uma senha dentro do limite com letras, número e símbolo. Variar a capitalização | Caracteres especiais foram aceitos. Não foi exigida uma combinação de maiúsculas e minúsculas |
| RN004 | Digitar duas senhas diferentes no cadastro e enviar | A divergência foi indicada e o cadastro foi bloqueado |
| RN005 | Repetir o cadastro de uma conta existente, trocando a capitalização do e-mail | A duplicidade foi identificada e a nova conta foi bloqueada |
| RN006 | Enviar o cadastro com todos os dados válidos e e-mail inédito | A tela de login foi aberta com o e-mail preenchido |
| RN007 | Entrar com o e-mail em outra capitalização e a senha original. Depois, alterar a capitalização da senha | O login aceitou a variação do e-mail e rejeitou a senha alterada |
| RN008 | Tentar entrar com senha incorreta. Repetir com e-mail malformado | A primeira tentativa exibiu “E-mail ou senha incorretos.” e a segunda, “Informe um e-mail válido.” |
| RN009 | Clicar em **Usar conta de teste** e observar a tela antes de clicar em **Entrar** | O primeiro clique preencheu os dados. O segundo abriu a coleção |
| RN010 | Mostrar e ocultar cada senha separadamente no cadastro e no login | Cada controle alterou apenas a visibilidade do próprio campo |

## Sessão

Entre com uma conta válida antes de cada verificação independente. Nos testes de acesso após a saída, aguarde a confirmação do logout.

| Regra | Ação | Resultado observado |
| --- | --- | --- |
| RN011 | Atualizar a página e depois forçar uma atualização | A sessão permaneceu ativa nos dois casos |
| RN011 | Remover os cookies e recarregar a coleção | O usuário voltou ao login |
| RN011 | Manter a página aberta sem interação | Não foi possível determinar o tempo de expiração |
| RN012 | Clicar em **Sair** e aguardar | A sessão foi encerrada |
| RN012 | Sair e usar **Voltar** no navegador | A coleção não voltou a ficar acessível |
| RN012 | Acessar `/#colecao` diretamente após sair | A aplicação redirecionou para o login |
| RN012 | Clicar em **Sair** e forçar a atualização ao mesmo tempo | A sessão permaneceu ativa. [Ver BUG-001](bugs.md#logout) |
| RN013 | Entrar com nomes de capitalização variada e com um nome de 60 caracteres | A saudação preservou as letras originais. O nome longo quebrou de linha dentro da tela |

## Postman

### Limites do nome pela API

No Postman, use `POST http://127.0.0.1:3000/api/register` com corpo JSON. Mude `name` em cada linha e use um novo endereço para cada cadastro.

```json
{
  "name": "Ga",
  "email": "qa002@example.com",
  "password": "Senha1234"
}
```

| Caso | Nome | HTTP esperado e obtido | Resposta observada |
| --- | --- | --- | --- |
| API-001 | `G` | 400 | “Confira o nome e os requisitos da senha.” |
| API-002 | `Ga` | 201 | Nome e e-mail da conta criada |
| API-003 | 61 caracteres | 400 | “Confira o nome e os requisitos da senha.” |
| API-004 | 60 caracteres | 201 | Nome e e-mail da conta criada |

### Fluxo de autenticação

A coleção **Lado B — Fluxo de autenticação** usa um novo e-mail em cada iteração. Mantenha o mesmo endereço e a mesma senha no cadastro e no login da iteração. Preserve os cookies entre as chamadas.

| Ordem | Requisição | HTTP esperado | Objetivo |
| --- | --- | --- | --- |
| 1 | `POST /api/register` | 201 | Criar a conta |
| 2 | `POST /api/login` | 200 | Autenticar o usuário cadastrado |
| 3 | `GET /api/session` | 200 | Consultar o perfil autenticado |
| 4 | `POST /api/logout` | 204 | Encerrar a sessão |
| 5 | `GET /api/session` | 401 | Confirmar que o perfil deixou de estar acessível |

**Resultado registrado no Collection Runner** — 5 iterações, 25 requisições, 95 verificações aprovadas e 0 falhas. Essa sequência aguarda o término de cada chamada. O [cenário de saída com atualização simultânea](bugs.md#logout) depende do navegador e exige uma execução separada.
