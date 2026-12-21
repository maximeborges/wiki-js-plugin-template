import fs from 'node:fs'
import path from 'node:path'

import resolve from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'

import { stripTypes } from './shared/strip-types.mjs'

/**
 * The plugins in this repository: every directory holding a `definition.yml`.
 */
const PLUGINS = fs
  .readdirSync('.', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(entry.name, 'definition.yml')))
  .map((entry) => entry.name)

/**
 * Copies what a plugin ships as it is -- `definition.yml` and `locales/` -- into its output folder, so
 * that `dist/<key>/` is a complete plugin, the folder `pluginsPath` holds.
 */
function pluginFiles(key, outputDir) {
  return {
    name: 'plugin-files',
    buildStart() {
      this.addWatchFile(path.join(key, 'definition.yml'))
    },
    generateBundle() {
      const files = [
        'definition.yml',
        ...(fs.existsSync(path.join(key, 'locales'))
          ? fs.readdirSync(path.join(key, 'locales')).map((file) => path.join('locales', file))
          : [])
      ]
      for (const file of files) {
        fs.mkdirSync(path.join(outputDir, key, path.dirname(file)), { recursive: true })
        fs.copyFileSync(path.join(key, file), path.join(outputDir, key, file))
      }
    }
  }
}

/**
 * The rollup configuration for one plugin, or for all of them -- the way `blocks/rollup.config.mjs`
 * builds the core's content blocks, with the same plugins and the same output format:
 *
 *   - `server.js`: `server/plugin.ts` and everything it imports, as ONE ES module for Node. One file,
 *     so that a reload can import it again under a new URL (the core adds a hash of its bytes) and get
 *     the new code rather than Node's cached copy -- which a tree of relative imports would not.
 *   - `client/<name>.js`: each element in `client/`, as an ES module for the browser, Lit included,
 *     with what they share in a hashed chunk beside them.
 *
 * `dist/<key>/` is then the whole plugin: copy or mount it into the wiki's `pluginsPath`.
 */
export function buildConfig({ only, outputDir = 'dist' } = {}) {
  return PLUGINS.filter((key) => !only || key === only).flatMap((key) => {
    const clientEntries = fs.existsSync(path.join(key, 'client'))
      ? fs
          .readdirSync(path.join(key, 'client'))
          .filter((file) => file.endsWith('.js'))
          .map((file) => path.join(key, 'client', file))
      : []
    return [
      ...(fs.existsSync(path.join(key, 'server', 'plugin.ts'))
        ? [
            {
              input: path.join(key, 'server', 'plugin.ts'),
              output: { file: path.join(outputDir, key, 'server.js'), format: 'es' },
              plugins: [stripTypes(), resolve({ preferBuiltins: true }), pluginFiles(key, outputDir)]
            }
          ]
        : []),
      ...(clientEntries.length > 0
        ? [
            {
              input: clientEntries,
              output: {
                dir: path.join(outputDir, key, 'client'),
                format: 'es',
                entryFileNames: '[name].js',
                chunkFileNames: 'shared-[hash].js'
              },
              plugins: [
                stripTypes(),
                resolve({ exportConditions: ['production'] }),
                terser({ ecma: 2019, module: true })
              ]
            }
          ]
        : [])
    ]
  })
}

export default buildConfig()
