const fs = require('node:fs')
fs.mkdirSync('public', { recursive: true })
for (const name of fs.readdirSync('.')) {
  if (/^[\w.-]+\.(html|css|woff2|txt|js|mjs)$/.test(name) && name !== 'next.config.js') {
    fs.copyFileSync(name, 'public/' + name)
  }
}
