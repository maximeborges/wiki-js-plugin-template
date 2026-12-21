/**
 * The Wiki.js plugin API, version 1 -- the server half, as `dev/specs/plugins.md` in the core states
 * it (the `plugin-system` branch of the Wiki.js fork); matches `apiVersion: 1` in `definition.yml`.
 * Plugins import types from here and nothing from the core: everything they read comes through the
 * context. Kept to what the spec says, so that a change of the API is a change
 * of this file and of each plugin's `server/plugin.ts` glue, never of its `lib/`.
 *
 * Every helper is already bound to the requester: it answers only what that reader may be told of.
 * Transformers return REFERENCES -- which page, which menu item, which listing row -- and the core reads
 * each one again as the reader, dropping whatever the reader may not see.
 */

export interface MenuItem {
  id: string
  type: 'link' | 'header' | 'separator' | 'menu'
  label?: string
  icon?: string
  target?: string
  targetNavId?: string
  /** On a `showLink` menu item: the path of the page it also links to, where the reader may open it. */
  targetPage?: string
  showLink?: boolean
  openInNewWindow?: boolean
  expandByDefault?: boolean
  children?: MenuItem[]
  decorations?: Array<{ plugin: string; data: unknown }>
}

export interface MenuOwner {
  locale: string | null
  /** Empty for a locale's root menu, null for one whose owner is gone. */
  path: string | null
  isRoot: boolean
}

/** One item of what a `navigation.items` transformer answers. */
export interface MenuItemRef {
  /** The item: in the menu handed in (`navId` left out), or in another menu the reader can read. */
  ref: { navId?: string; itemId: string }
  /** Lead to the same page at another locale's address. */
  target?: { locale: string; path: string }
  /** Take the label from the page at the same path in another locale. */
  labelFrom?: { locale: string; path: string }
  /** Open the menu another locale has at the same location instead. */
  targetNavId?: string
  children?: MenuItemRef[]
  /** Handed to this plugin's `nav:itemDecoration` element, one property per key. */
  decoration?: unknown
}

export interface BrowseItem {
  path: string
  fileName: string
  title: string
  icon: string | null
  isPage: boolean
  isFolder: boolean
}

export interface BrowseLevel {
  path: string
  title: string
  truncated: boolean
  items: BrowseItem[]
}

export interface ListedPage {
  id: string
  path: string
  title: string
  updatedAt: string | Date
}

export interface ListedPagesQuery {
  path?: string
  tags?: string[] | null
  limit?: number
  orderBy?: 'createdAt' | 'fileName' | 'title' | 'updatedAt'
  orderByDirection?: 'asc' | 'desc'
  depth?: number
}

export interface PluginContext {
  plugin: { key: string; config: Record<string, any> }
  site: {
    id: string
    primaryLocale: string
    activeLocales: string[]
    navigation: { addPagesPlacement: 'alphabetical' | 'end' }
  }
  /** The locale the reader is browsing in, where the request says. */
  readerLocale: string | null
  log: { info(message: string): void; warn(message: string): void }
  urlFor(locale: string, path: string): string
  /** The page a menu link's target addresses, read in `locale`, or null for anything else. */
  linkedPage(href: string, locale: string): { locale: string; path: string } | null
  pages: {
    findMany(
      locale: string,
      paths: string[]
    ): Promise<Map<string, { id: string; locale: string; path: string; title: string }>>
    mayWrite(locale: string, path: string): boolean
  }
  access: { mayRead(locale: string, path: string): boolean }
  menus: {
    /** A menu as the reader sees it, untouched by any plugin. */
    read(navId: string): Promise<MenuItem[]>
    /** A menu as the reader is SHOWN it: every enabled plugin's `navigation.items` applied. */
    display(navId: string): Promise<MenuItem[]>
    owners(navIds: string[]): Promise<Map<string, MenuOwner>>
    ownedAt(locale: string, path: string): Promise<string | null>
  }
  tree: {
    browse(locale: string, path: string): Promise<BrowseLevel | null>
    listPages(locale: string, query: ListedPagesQuery): Promise<ListedPage[]>
  }
}

/** What an observer (`events` in `definition.yml`) is handed besides the webhook payload. */
export interface PluginEventContext {
  plugin: { key: string; config: Record<string, any> }
  site: { id: string; primaryLocale: string; activeLocales: string[] }
  log: { info(message: string): void; warn(message: string): void }
}

/** What a plugin's `server.js` may export -- every member optional. */
export interface PluginServerModule {
  transformers?: {
    'page:resolve'?: (
      input: { locale: string; path: string },
      ctx: PluginContext
    ) => { locale: string; path: string; data?: unknown } | null | Promise<{ locale: string; path: string; data?: unknown } | null>
    'navigation:items'?: (
      input: { navId: string; owner: MenuOwner | null; items: MenuItem[] },
      ctx: PluginContext
    ) => MenuItemRef[] | undefined | Promise<MenuItemRef[] | undefined>
    'tree:browse'?: (
      input: { locale: string; path: string; level: BrowseLevel | null },
      ctx: PluginContext
    ) => unknown
    'tree:pages'?: (
      input: { locale: string; query: ListedPagesQuery; pages: ListedPage[] },
      ctx: PluginContext
    ) => unknown
  }
  validators?: Partial<Record<'page:create' | 'page:edit', (payload: any, ctx: PluginContext) => string | null | Promise<string | null>>>
  events?: Record<string, (payload: any, ctx: PluginEventContext) => unknown>
  queries?: Record<string, (query: Record<string, string>, ctx: PluginContext) => unknown>
}
