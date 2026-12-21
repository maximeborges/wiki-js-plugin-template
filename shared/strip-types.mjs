import { stripTypeScriptTypes } from 'node:module'

/**
 * Lets rollup read TypeScript the way Node runs it: by erasing the types, nothing else. The plugins'
 * `lib/` and `server/` sources are written for Node's own type stripping (erasable syntax only, `.ts`
 * import specifiers), so this is the same transform Node would apply, done at build time -- which is
 * what lets each plugin's server half ship as one bundled file the core can re-import on a reload.
 */
export function stripTypes() {
  return {
    name: 'strip-types',
    transform(code, id) {
      if (!id.endsWith('.ts')) {
        return null
      }
      return { code: stripTypeScriptTypes(code, { mode: 'strip' }), map: null }
    }
  }
}
