# Wiki.js plugin template

> [!WARNING]
> **Not meant for production use.** This template targets the plugin system of
> [our Wiki.js fork](https://github.com/maximeborges/wiki-js/tree/plugin-system), a demonstration
> built to discuss the idea with the Wiki.js maintainers. **Official Wiki.js has no plugin system**:
> plugins made from this template only load on that fork. Its plugin API is a prototype that may
> change without notice, and plugins run inside the server with full access (there is no sandbox).
> We use it for our own wiki; it is shared as an example, not as something others should depend on.

A starting point for a plugin for the [Wiki.js plugin system](https://github.com/maximeborges/wiki-js/tree/plugin-system)
— a prototype, proposed upstream, of features that live outside the Wiki.js core. The plugin API is
specified in [`dev/specs/plugins.md`](https://github.com/maximeborges/wiki-js/blob/plugin-system/dev/specs/plugins.md);
read it first. This template follows its version 1.

It contains one example plugin, `example/`: a notice above every article, set in
**Administration → Plugins**, and an observer that logs every page created.

## Layout

```
<key>/                    one folder per plugin; the folder name is its key
  definition.yml          what the plugin is: settings, events, interface elements
  locales/<code>.json     its interface strings, one flat object per locale
  lib/*.ts                the plugin's logic: pure functions, with lib/*.test.ts
  server/plugin.ts        glue to the server API: hooks → lib/, through the context
  client/*.js             interface elements: Lit, written as Wiki.js content blocks are
shared/                   theme.js (dark mode, as the core's blocks), the build's TypeScript step
types/wiki-plugin.d.ts    the plugin API's types — never import anything from Wiki.js itself
rollup.config.mjs         builds every plugin folder into dist/<key>/
```

Keep the logic in `lib/` and the plugin API out of it: if the API changes, only the glue in
`server/` and `client/` has to follow, and `lib/`'s tests say the plugin still behaves.

## Create a plugin

1. **Use this template** on GitHub (or clone it), and add it as a remote to take its updates later:
   `git remote add template https://github.com/maximeborges/wiki-js-plugin-template.git`.
2. Rename `example/` to your plugin's key (lowercase letters, digits and hyphens), and set `key:` in
   its `definition.yml` to the same name. Element tags must start with `<key>-`.
3. Write the logic in `lib/` with tests, then the hooks in `server/plugin.ts` and the elements in
   `client/`. The spec lists what each hook is handed and must return.

```sh
npm install
npm test          # lib/ tests (node --test)
npm run typecheck # tsc over lib/ and server/
npm run build     # dist/<key>/: definition.yml, locales/, server.js, client/*.js
```

Node.js 26 or later, as Wiki.js 3.

## Install into Wiki.js

`dist/<key>/` is the whole plugin. Wiki.js loads plugins from the folder `pluginsPath` names in its
`config.yml` (default `/wiki/plugins`):

- **On a server**: copy `dist/<key>` into that folder.
- **In a container**: mount a host folder at `/wiki/plugins`, e.g. with podman/docker
  `-v /srv/wiki-plugins:/wiki/plugins:ro`, and put `dist/<key>` in `/srv/wiki-plugins`.
- **From a release**: every `v*` tag gets a `<key>-<tag>.tar.gz` attached by the workflow; unpack it
  into the plugins folder.

Then, in **Administration → Plugins**: **Reload** (no restart — `manage:system`), enable the plugin
on the site, set its settings, drag it into place among the others, and **Apply**. Server changes
take effect at once; readers get changed interface elements on their next page load.

## Rules a plugin must keep

The core enforces most of these; know them anyway (spec §5–§6):

- **Transformers return references, never content** — which page, which menu item, which listing
  row. The core reads each again as the reader and drops what they may not see. Never try to show a
  reader a title or a link of your own making.
- **Transformers only run for display reads** (`X-Wiki-Display: 1`): a reader's page view, sidebar
  and listings. A request your element makes for what a reader sees must send that header.
- **Read through the context only.** A plugin runs in the Wiki.js process: nothing stops it from
  reaching further, but that is a contract, not a sandbox. Never import from Wiki.js, never touch
  its database, never write from a transformer or a query.
- **Validators refuse; they never modify. Observers only hear.** Both get copies.
- **Fail closed and fast.** A handler that throws or takes over 2 s is skipped as if the plugin were
  off. Don't rely on that: keep handlers quick and total.
- **Settings stay on the server.** Elements never receive them; expose what an element needs through
  a query. Mark credentials `sensitive: true`.
- **Elements are untrusted-input safe.** Show text with Lit's `${…}`; never put data into
  `innerHTML`/`unsafeHTML`.

## Update from the template

```sh
git fetch template
git merge template/main   # tooling, types and shared/ change here; your plugin folder does not
```

A new plugin API version changes `types/wiki-plugin.d.ts` and the spec; adapt your glue in
`server/` and `client/`, and raise `apiVersion` in `definition.yml`.

## License

AGPL-3.0, as Wiki.js. See [LICENSE](LICENSE).
