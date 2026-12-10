# Template security (`SEC-1`…`SEC-4`)

Angular escapes interpolation and sanitizes `[innerHTML]`, `[href]` and `[src]` bindings. Every rule here keeps a value on that path, or keeps a secret out of the bundle.

| Unsafe | Safe | Rule |
|---|---|---|
| `this.sanitizer.bypassSecurityTrustHtml(order.notes)` | `[innerHTML]="order.notes"`; Angular strips scripts and event handlers | `SEC-1` |
| `bypassSecurityTrustResourceUrl(url)` for a map embed | `trustedMapUrl(id)` builds the URL from a constant origin and an encoded id, in one function with a spec; nothing from input reaches the trusted call | `SEC-1` |
| `this.el.nativeElement.innerHTML = html` | an `[innerHTML]` binding | `SEC-2` |
| `` `<b>${name}</b>` `` passed to `[innerHTML]` | `<b>{{ name }}</b>` in the template | `SEC-2` |
| `<a href="{{ base }}/{{ path }}">` with an API path | `<a [href]="link()">` with `link` a `computed` over a parsed URL | `SEC-3` |
| `<a [href]="url" target="_blank">` | the same with `rel="noopener noreferrer"` | `SEC-3` |
| `environment.ts` with `apiKey: 'sk-…'` | the key stays on the server; the app calls its own backend | `SEC-4` |
| `localStorage.setItem('token', token)` | the token in an `HttpOnly` cookie the backend sets, or in memory | `SEC-4` |
| `headers: { Authorization: … }` in each service call | one interceptor that adds the header when the request URL starts with a configured own origin | `SEC-4` |

A reviewer greps the diff for `bypassSecurityTrust`, `innerHTML =`, `insertAdjacentHTML`, `document.write`, `outerHTML`, `target="_blank"` and `localStorage` and reads each hit against this table.
