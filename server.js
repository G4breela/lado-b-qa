// Servidor de treino local. Os dados duram apenas enquanto o processo estiver ativo.
const http = require('node:http')
const { readFile } = require('node:fs/promises')
const { join } = require('node:path')
const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')
const deriveKey = promisify(scrypt)

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/vinyl.svg': ['vinyl.svg', 'image/svg+xml'],
  '/dm-sans.woff2': ['dm-sans.woff2', 'font/woff2']
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

async function readBody(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return null
  let body = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    body += chunk
    if (body.length > 8192) return null
  }
  try {
    const data = JSON.parse(body)
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch {
    /* a rota devolve 400 */
  }
  return null
}

async function makeUser(name, email, password) {
  const salt = randomBytes(16)
  const hash = await deriveKey(password, salt, 64)
  return { name, email, salt, hash }
}

function profile({ name, email }) {
  return { name, email }
}

async function createServer() {
  const demo = await makeUser('Lia', 'lia@example.com', 'Vinil123')
  const users = new Map([[demo.email, demo]])
  const sessions = new Map()

  async function handle(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const path = req.url.split('?')[0]
    if (req.method === 'GET' && Object.hasOwn(files, path)) {
      const [file, type] = files[path]
      res.setHeader('Content-Type', type)
      return res.end(await readFile(join(__dirname, 'public', file)))
    }

    const sid = req.headers.cookie?.match(/(?:^|;\s*)sid=([^;]+)/)?.[1]
    const route = req.method + ' ' + path
    if (route === 'GET /api/session') {
      const user = sessions.get(sid)
      return user ? json(res, 200, profile(user)) : json(res, 401, { message: 'Entre para continuar.' })
    }
    if (route === 'POST /api/logout') {
      sessions.delete(sid)
      res.setHeader('Set-Cookie', 'sid=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0')
      res.writeHead(204)
      return res.end()
    }
    if (!['POST /api/register', 'POST /api/login'].includes(route)) {
      return json(res, 404, { message: 'Rota não encontrada.' })
    }

    const data = await readBody(req)
    const { email, password, name } = data || {}
    if (
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      !password ||
      password.length > 128
    ) {
      return json(res, 400, { message: 'Confira o e-mail e a senha.' })
    }

    const key = email.trim().toLowerCase()
    if (path === '/api/register') {
      if (
        typeof name !== 'string' ||
        name.trim().length < 2 ||
        name.trim().length > 60 ||
        password.length < 8 ||
        !/[a-zA-Z]/.test(password) ||
        !/\d/.test(password)
      ) {
        return json(res, 400, { message: 'Confira o nome e os requisitos da senha.' })
      }
      const user = await makeUser(name.trim(), key, password)
      // A verificação e a gravação ficam juntas mesmo em dois cadastros simultâneos.
      if (users.has(key)) return json(res, 409, { message: 'Este e-mail já está cadastrado.' })
      users.set(key, user)
      return json(res, 201, profile(user))
    }

    const user = users.get(key)
    const candidate = await deriveKey(password, (user || demo).salt, 64)
    if (!user || !timingSafeEqual(candidate, user.hash)) {
      return json(res, 401, { message: 'E-mail ou senha incorretos.' })
    }
    sessions.delete(sid)
    const token = randomBytes(32).toString('hex')
    sessions.set(token, user)
    res.setHeader('Set-Cookie', 'sid=' + token + '; Path=/; HttpOnly; SameSite=Strict')
    json(res, 200, profile(user))
  }

  return http.createServer((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) json(res, 500, { message: 'Erro no servidor.' })
      else res.end()
    })
  })
}

module.exports = { createServer }
if (require.main === module) {
  const port = Number(process.env.PORT || 3000)
  createServer().then((server) =>
    server.listen(port, '127.0.0.1', () => {
      console.log('Lado B em http://127.0.0.1:' + server.address().port)
    })
  )
}
