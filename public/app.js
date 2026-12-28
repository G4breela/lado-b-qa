const panel = document.querySelector('#panel')
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`

async function api(path, body) {
  const response = await fetch(
    '/api/' + path,
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        }
      : {}
  )
  if (response.status === 204) return null
  if (response.status >= 500) throw new Error('indisponível')
  const data = await response.json()
  return { ok: response.ok, data, status: response.status }
}

function field(id, label, type, placeholder, symbol, autocomplete, hint = '') {
  return `<div class="field">
    <label for="${id}">${label}</label>
    <div class="control">
      ${icon(symbol)}
      <input id="${id}" name="${id}" data-cy="${id}" type="${type}" required
        placeholder="${placeholder}" autocomplete="${autocomplete}"
        aria-describedby="${id}-error${hint ? ' hint' : ''}">
      ${
        type === 'password'
          ? `<button type="button" class="reveal" data-cy="toggle-${id}"
        aria-label="Mostrar ${label.toLowerCase()}" aria-pressed="false">${icon('eye')}</button>`
          : ''
      }
    </div>
    ${hint ? `<p id="hint" class="hint">${hint}</p>` : ''}
    <span id="${id}-error" data-cy="${id}-error" class="error" aria-live="polite"></span>
  </div>`
}

function notice(message, success = false) {
  const box = panel.querySelector('.notice')
  box.textContent = message
  box.classList.toggle('success', success)
}

function validate({ name, email, password, confirm }, register) {
  const errors = {}
  if (register && (name.length < 2 || name.length > 60))
    errors.name = 'Informe um nome de 2 a 60 caracteres.'
  if (!email) errors.email = 'Informe seu e-mail.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Informe um e-mail válido.'
  if (!password) errors.password = 'Informe sua senha.'
  else if (password.length > 128) errors.password = 'Use no máximo 128 caracteres.'
  else if (register && (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password))) {
    errors.password = 'A senha não atende aos requisitos.'
  }
  if (register && !confirm) errors.confirm = 'Confirme sua senha.'
  else if (register && password !== confirm) errors.confirm = 'As senhas não coincidem.'
  return errors
}

function showForm(register, savedEmail = '') {
  panel.classList.toggle('register', register)
  const action = register ? 'Criar conta' : 'Entrar'
  document.title = action + ' | Lado B'
  panel.innerHTML = `
    <h1>${register ? 'Criar conta' : 'Boas-vindas!'}</h1>
    <p>${register ? 'Comece sua coleção de discos.' : 'Entre para acessar sua coleção de discos.'}</p>
    <p role="status" data-cy="notice" class="notice"></p>
    <form novalidate data-cy="${register ? 'register' : 'login'}">
      ${register ? field('name', 'Nome', 'text', 'Seu nome', 'person', 'name') : ''}
      ${field('email', 'E-mail', 'email', 'voce@exemplo.com', 'mail', 'email')}
      ${field(
        'password',
        'Senha',
        'password',
        register ? 'Crie uma senha' : 'Digite sua senha',
        'lock',
        register ? 'new-password' : 'current-password',
        register ? 'De 8 a 128 caracteres, com letra (A–Z) e número.' : ''
      )}
      ${register ? field('confirm', 'Confirmar senha', 'password', 'Repita a senha', 'lock', 'new-password') : ''}
      <button type="submit" data-cy="submit" class="primary">${action} ${icon('arrow')}</button>
      ${register ? '' : `<button type="button" data-cy="demo" class="demo">${icon('flask')} Usar conta de teste</button>`}
    </form>
    <p class="switch">${register ? 'Já tem uma conta?' : 'Ainda não tem conta?'}
      <a href="${register ? '#entrar' : '#cadastro'}" data-cy="switch">${register ? 'Entrar' : 'Criar conta'}</a>
    </p>`
  const form = panel.querySelector('form')
  const submit = form.querySelector('[type=submit]')
  const inputs = form.querySelectorAll('input')
  function setError(input, message) {
    input.setAttribute('aria-invalid', String(Boolean(message)))
    document.getElementById(input.id + '-error').textContent = message || ''
  }
  if (savedEmail) {
    notice('Conta criada! Entre com sua senha.', true)
    form.elements.email.value = savedEmail
    form.elements.password.focus()
  }
  for (const input of inputs) {
    input.oninput = () => {
      setError(input, '')
      notice('')
    }
  }
  form.querySelectorAll('.reveal').forEach((button) => {
    const input = button.previousElementSibling
    button.onclick = () => {
      const show = input.type === 'password'
      input.type = show ? 'text' : 'password'
      button.setAttribute('aria-pressed', String(show))
    }
  })
  if (!register) {
    form.querySelector('.demo').onclick = () => {
      form.elements.email.value = 'lia@example.com'
      form.elements.password.value = 'Vinil123'
      inputs.forEach((input) => setError(input, ''))
      notice('')
      submit.focus()
    }
  }
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (submit.disabled) return
    notice('')
    const data = Object.fromEntries(new FormData(form))
    data.email = data.email.trim()
    if (register) data.name = data.name.trim()
    const errors = validate(data, register)
    inputs.forEach((input) => setError(input, errors[input.name]))
    if (Object.keys(errors).length) return form.querySelector('[aria-invalid=true]').focus()

    delete data.confirm
    submit.disabled = true
    submit.textContent = register ? 'Criando conta…' : 'Entrando…'
    try {
      const result = await api(register ? 'register' : 'login', data)
      if (!form.isConnected) return
      if (!result.ok) return notice(result.data.message)
      if (register) {
        history.replaceState(null, '', '#entrar')
        showForm(false, result.data.email)
      } else showCollection(result.data)
    } catch {
      if (form.isConnected) notice('Serviço indisponível. Tente novamente.')
    } finally {
      submit.disabled = false
      submit.innerHTML = action + ' ' + icon('arrow')
    }
  }
}

function showCollection(user) {
  history.replaceState(null, '', '#colecao')
  document.title = 'Minha coleção | Lado B'
  panel.classList.remove('register')
  panel.innerHTML = `<h1 data-cy="welcome"></h1><p>Sua coleção de demonstração</p>
    <ul class="collection">
      <li><span class="cover"></span>Sol de domingo</li>
      <li><span class="cover"></span>Azul elétrico</li>
      <li><span class="cover"></span>Jardim de som</li>
    </ul>
    <p role="status" data-cy="notice" class="notice"></p>
    <button data-cy="logout" class="primary">Sair ${icon('arrow')}</button>`
  panel.querySelector('h1').textContent = 'Olá, ' + user.name + '!'
  panel.querySelector('button').onclick = async () => {
    try {
      await api('logout', {})
      history.replaceState(null, '', '#entrar')
      showForm(false)
      notice('Você saiu da sua conta.', true)
    } catch {
      notice('Não foi possível sair. Tente novamente.')
    }
  }
}

async function route() {
  const hash = location.hash
  try {
    const result = await api('session')
    if (hash !== location.hash) return
    if (result.ok) return showCollection(result.data)
    if (hash === '#colecao') history.replaceState(null, '', '#entrar')
    showForm(hash === '#cadastro')
  } catch {
    showForm(false)
    notice('Não foi possível consultar a sessão. Tente entrar novamente.')
  }
}

window.addEventListener('hashchange', route)
route()
