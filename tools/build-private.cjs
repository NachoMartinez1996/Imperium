// Construcción reproducible del mismo motor utilizado por Node.js.
const { buildSync } = require('../server/node_modules/esbuild')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
buildSync({
  absWorkingDir: root,
  stdin: {
    contents:
      "module.exports = {...require('./server/engine.cjs'),record:require('./server/honors.cjs').record}",
    resolveDir: root,
  },
  bundle: true,
  platform: 'browser',
  format: 'iife',
  globalName: 'ImperiumEngine',
  outfile: path.join(root, 'private-engine.js'),
  alias: { 'node:crypto': './tools/browser-random.cjs' },
  legalComments: 'none',
})
