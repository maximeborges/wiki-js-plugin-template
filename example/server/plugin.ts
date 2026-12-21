/**
 * The example's server half — glue only: the plugin API on one side, `lib/` on the other. A change of
 * the plugin API is a change of this file. Built into ONE `server.js`, which the core imports again on
 * Admin → Plugins → Reload.
 */

import type { PluginContext, PluginEventContext, PluginServerModule } from '../../types/wiki-plugin.d.ts'
import { noticeText } from '../lib/notice.ts'

/**
 * Observers, by webhook event name — called only for the events `definition.yml` lists, with the
 * payload the webhook of the same name is sent. They cannot change anything; this one just logs.
 */
export const events: PluginServerModule['events'] = {
  'page:create': (payload: { path: string; locale: string }, ctx: PluginEventContext) => {
    ctx.log.info(`page created: ${payload.locale}/${payload.path}`)
  }
}

/**
 * Read-only questions the plugin's own element asks (a display read). The element cannot read the
 * plugin's settings — they stay on the server — so it asks for the one thing it needs.
 */
export const queries: PluginServerModule['queries'] = {
  notice: (_query: Record<string, string>, ctx: PluginContext) => ({
    text: noticeText(ctx.plugin.config.message)
  })
}
