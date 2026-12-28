// Uma instância nova em porta livre evita interferência no ambiente manual.
const { createServer } = require('../server')
const cypress = require('cypress')
const { once } = require('node:events')

async function main() {
  const server = await createServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const baseUrl = 'http://127.0.0.1:' + server.address().port
  try {
    if (process.argv[2] === 'open') {
      await cypress.open({ config: { baseUrl }, testingType: 'e2e' })
    } else {
      const results = await cypress.run({ config: { baseUrl } })
      if (results.failures || results.totalFailed || !results.totalTests) process.exitCode = 1
    }
  } finally {
    server.close()
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
