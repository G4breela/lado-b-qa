const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { createServer } = require('../server')

let server, url
before(async () => {
  server = await createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api/'
})
after(() => server.close())

function request(route, data, cookie = '') {
  return fetch(url + route, {
    method: data ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify(data)
  })
}

const user = { name: 'Rita', email: 'rita@example.com', password: 'Discos12' }
const demo = { email: 'lia@example.com', password: 'Vinil123' }

test('API-01 | Cria a conta, normaliza os dados e devolve apenas o perfil público', async () => {
  const res = await request('register', { ...user, name: ' Rita ', email: ' RITA@Example.com ' })
  assert.equal(res.status, 201)
  assert.deepEqual(await res.json(), { name: 'Rita', email: user.email })
  assert.equal(res.headers.has('set-cookie'), false)
  assert.equal((await request('login', user)).status, 200)
})

test('API-02 | Recusa e-mail já cadastrado sem diferenciar maiúsculas', async () => {
  const res = await request('register', { ...user, email: demo.email.toUpperCase() })
  assert.equal(res.status, 409)
  assert.equal((await request('login', demo)).status, 200)
})

test('API-03 | Aceita somente um dos dois cadastros simultâneos do mesmo e-mail', async () => {
  const data = { ...user, email: 'duplo@example.com' }
  const results = await Promise.all([request('register', data), request('register', data)])
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409])
})

test('API-04 | Recusa dados inválidos mesmo sem a validação do navegador', async () => {
  for (const invalid of [
    { name: ' ' },
    { email: 'teste@' },
    { password: 'Abc1234' },
    { password: 'abcdefgh' },
    { password: '12345678' },
    { password: 'a'.repeat(128) + '2' }
  ]) {
    const res = await request('register', { ...user, ...invalid })
    assert.equal(res.status, 400)
  }
})

test('API-05 | Falhas de login devolvem a mesma mensagem e não criam sessão', async () => {
  for (const invalid of [{ password: 'Errada12' }, { email: 'ausente@example.com' }]) {
    const res = await request('login', { ...demo, ...invalid })
    assert.equal(res.status, 401)
    assert.equal(res.headers.has('set-cookie'), false)
    assert.deepEqual(await res.json(), { message: 'E-mail ou senha incorretos.' })
  }
})

test('API-06 | A sessão exige cookie e deixa de funcionar após sair', async () => {
  assert.equal((await request('session')).status, 401)
  const login = await request('login', demo)
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const active = await request('session', undefined, cookie)
  assert.equal(active.status, 200)
  assert.deepEqual(await active.json(), { name: 'Lia', email: demo.email })
  assert.equal((await request('logout', {}, cookie)).status, 204)
  assert.equal((await request('session', undefined, cookie)).status, 401)
})
