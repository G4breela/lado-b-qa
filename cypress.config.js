const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:3000',
    viewportWidth: 1280,
    viewportHeight: 800,
    testIsolation: true
  },
  video: false,
  screenshotOnRunFailure: true
})
