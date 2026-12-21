import { LitElement, html, css, nothing } from 'lit'

import { DarkMode } from '../../shared/theme.js'

const KEY = 'example'

/** What marks a request as a display read — the only kind plugins have a say in. */
const DISPLAY_READ = { 'x-wiki-display': '1' }

/** The notice text, asked once per page load; every element on the page shares the answer. */
let noticeRequest = null

/**
 * `<example-notice>` — the core's `page:aboveArticle` place: the configured notice above every
 * article, hidden where there is none.
 *
 * Written as a Wiki.js content block is (spec §7): a Lit element with a shadow root, themed off
 * `:host` and the site's CSS variables, dark mode through the `dark` attribute, and reaching the app
 * through `WIKI_STATE`, `WIKI_ROUTER` and `API_CLIENT`. Props from the place: `pageId`, `resolution`.
 */
export class ExampleNotice extends LitElement {
  static properties = {
    pageId: { attribute: false },
    text: { state: true }
  }

  constructor() {
    super()
    this.pageId = ''
    this.text = null
    this._darkMode = new DarkMode(this)
  }

  connectedCallback() {
    super.connectedCallback()
    this.setAttribute('role', 'note')
    noticeRequest ??= API_CLIENT.get(`sites/${WIKI_STATE.site.id}/plugins/${KEY}/queries/notice`, {
      headers: DISPLAY_READ
    })
      .json()
      .then((resp) => resp?.result?.text ?? null)
      .catch(() => null)
    noticeRequest.then((text) => {
      this.text = text
    })
  }

  willUpdate() {
    this.hidden = !this.text
  }

  render() {
    if (!this.text) {
      return nothing
    }
    const label = WIKI_STATE.site.pluginString(KEY, 'label')
    return html`<div class="box">
      <iconify-icon class="icon" icon="mdi:information-outline" aria-hidden="true"></iconify-icon>
      <div class="text"><span class="visually-hidden">${label}: </span>${this.text}</div>
    </div>`
  }

  /*
    The box is drawn inside the shadow root rather than on the host: the app's reset outside
    (Tailwind's preflight) outranks any :host rule. The host only takes the place's spacing.
  */
  static styles = css`
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    :host {
      display: block;
    }
    .box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      border: 1px solid color-mix(in srgb, var(--q-primary, #1976d2) 40%, transparent);
      border-left-width: 4px;
      border-radius: 6px;
      background-color: color-mix(in srgb, var(--q-primary, #1976d2) 8%, transparent);
      font-size: 0.875rem;
      line-height: 1.25rem;
    }
    :host([dark]) .box {
      color: #e5e7eb;
    }
    .icon {
      font-size: 22px;
      flex-shrink: 0;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
  `
}

customElements.define('example-notice', ExampleNotice)
