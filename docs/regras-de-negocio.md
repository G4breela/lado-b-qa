[Lado B](../README.md) / Regras de negócio · [Testes manuais](testes-manuais.md) · [Investigações](bugs.md)

# Regras de negócio

Este levantamento descreve o comportamento esperado e o que observei ao testar o Lado B. As perguntas em aberto indicam decisões de produto que ainda precisam de confirmação.

## Cadastro

### RN001 — Nome

O nome é obrigatório e deve ter de **2 a 60 caracteres**, incluindo os limites. Um campo vazio ou preenchido apenas com espaços deve impedir a criação da conta.

Na interface e na API, os espaços no início e no fim são removidos antes da validação. O nome `12345` foi aceito. A regra de tamanho, por si só, permite esse valor.

**Em aberto** — O nome deve conter pelo menos uma letra? A remoção dos espaços externos deve fazer parte do requisito formal?

[CT-001 a CT-007](testes-manuais.md#nome) · [Análise dos dados aceitos](bugs.md#critérios)

### RN002 — E-mail

O e-mail é obrigatório. Nos testes, o formulário exigiu texto antes do `@`, um único `@` e um domínio com ponto e texto dos dois lados do ponto. Espaços internos impediram o cadastro manual.

O formulário aceitou `g@com.br`. Esse endereço atende ao padrão verificado pela aplicação. A aceitação do formato não comprova que a caixa postal exista.

**Em aberto** — O cadastro deve verificar apenas o formato ou também confirmar que o usuário tem acesso ao endereço informado?

[Exemplos testados](testes-manuais.md#e-mail) · [Divergência com o Cypress](bugs.md#divergência)

### RN003 — Senha

A senha deve ter de **8 a 128 caracteres**, com pelo menos uma letra de A a Z, maiúscula ou minúscula, e um número. Pode conter caracteres especiais. Não foi observada exigência de combinar maiúsculas e minúsculas ou de usar uma proporção específica entre letras e números.

### RN004 — Confirmação da senha

A confirmação é obrigatória no cadastro e deve coincidir exatamente com a senha. Se houver divergência, o formulário deve impedir o envio e indicar que as senhas não coincidem. A confirmação é verificada no formulário e não integra o corpo da requisição de cadastro.

### RN005 — E-mail já cadastrado

Cada e-mail deve identificar uma única conta. Alterar letras maiúsculas e minúsculas de um endereço cadastrado não permite criar uma segunda conta. O sistema deve informar a duplicidade e permanecer no cadastro.

### RN006 — Cadastro concluído

Com dados válidos e e-mail disponível, o sistema deve criar a conta e levar o usuário à tela de login. No fluxo observado, a mensagem é “Conta criada! Entre com sua senha.”, o e-mail aparece preenchido e a senha fica em branco.

**Em aberto** — O preenchimento automático do e-mail deve ser mantido como critério obrigatório de aceite?

## Acesso

### RN007 — Login válido

Com e-mail cadastrado e senha correta, o sistema deve autenticar o usuário e abrir a coleção. O e-mail aceita variações de maiúsculas e minúsculas. A senha diferencia essas variações.

### RN008 — Login inválido

O acesso à coleção deve permanecer bloqueado quando os dados forem inválidos.

| Condição | Resposta da aplicação |
| --- | --- |
| E-mail fora do formato esperado | “Informe um e-mail válido.” |
| Senha incorreta | “E-mail ou senha incorretos.” |
| E-mail bem formatado sem conta correspondente | A API usa a mesma mensagem de credenciais incorretas |

**Em aberto** — Confirmar se a mensagem genérica deve ser mantida para os dois tipos de falha de autenticação.

### RN009 — Conta de teste

O botão **Usar conta de teste** preenche as credenciais de demonstração. No fluxo observado, o usuário ainda precisa clicar em **Entrar** para abrir a coleção.

**Em aberto** — Confirmar se as credenciais de demonstração devem poder ser visualizadas e se o acesso deve continuar exigindo o segundo clique.

### RN010 — Visibilidade da senha

Em login e cadastro, o controle de visibilidade deve alternar entre mostrar e ocultar a senha sem alterar o valor digitado. No cadastro, os controles de **Senha** e **Confirmar senha** devem funcionar de forma independente.

## Sessão e coleção

### RN011 — Persistência da sessão

Após o login, recarregar a página normalmente ou forçar a atualização deve manter o acesso enquanto a sessão for válida. Ao remover o cookie de sessão e consultar a coleção de novo, o usuário deve voltar ao login.

**Pendente de teste** — Não foi determinado um prazo de expiração por inatividade. É preciso definir o intervalo esperado antes de avaliar esse comportamento.

### RN012 — Logout e acesso após a saída

Ao concluir a saída, o usuário deve retornar ao login. Usar **Voltar** ou acessar diretamente `#colecao` não deve restaurar o acesso. Uma consulta à sessão após o logout deve retornar `401`.

[Investigação da saída simultânea à atualização da página](bugs.md#logout)

### RN013 — Nome exibido na coleção

Após a autenticação, a saudação deve identificar a conta pelo nome cadastrado e preservar maiúsculas e minúsculas. Por exemplo, para Gabriela, a saudação esperada é “Olá, Gabriela!” Com 60 caracteres, o texto quebrou de linha sem ultrapassar a área disponível.

**Em aberto** — Confirmar se a exibição integral deve ser mantida em telas menores ou se existe uma regra de abreviação.

[Verificações de cadastro e acesso](testes-manuais.md#exploratórios) · [Verificações de sessão e coleção](testes-manuais.md#sessão)
