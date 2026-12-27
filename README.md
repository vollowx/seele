# seele

[![npm package](https://img.shields.io/npm/v/%40vollowx%2Fseele)](https://www.npmjs.com/package/@vollowx/seele)
[![builds.sr.ht status](https://builds.sr.ht/~lucaz/seele.svg)](https://builds.sr.ht/~lucaz/seele?)

[https://tideover.cc/seele/](https://tideover.cc/seele/)
[docs/](https://tideover.cc/seele/docs/)

seele is a generic and extensible [Web Components][web-comps] library with a
focus on accessibility and keyboard-control.

It provides base component classes, mixins and controllers for authoring
components in the design you want, and also styled components in the following
design guideline(s):

- [Material 3 Expressive](https://m3.material.io/) ([docs](https://tideover.cc/seele/docs/m3/))
- Windows 98 (most styles are from [98.css](https://jdan.github.io/98.css/), [docs](https://tideover.cc/seele/docs/win98/))

![seele components screenshot](./preview.png)

_* seele is an abbrev for "Standard Extensible Elements". Though having nothing
to do with "souls", seele is pronounced /ˈzeːlə/, as it is in German._

## Features

What's the differences comparing to other projects?

- Accessible and keyboard-accessible - all components are based on the
  [APG Patterns][apg-patterns]
- Flexible - seele provides not only the styled components, but also the base
  ones and the mix-ins that compose them, allowing you to write your components
  easily
- Up-to-date - seele uses new Web features as much as possible, (see the README),
  meaning that its size is relatively small and the compatibility is not the
  best

## Getting started

Check out [Installation](https://tideover.cc/seele/docs/installation/)
and [Usage](https://tideover.cc/seele/docs/usage/).

## Documentation

- [Documentation](https://tideover.cc/seele/docs/), ([source](./docs/00-Overview.md))
- [Backup site](https://lucaz.srht.site/)

## Download

- [npm package](https://www.npmjs.com/package/@vollowx/seele)
- [The source at SourceHut](https://sr.ht/~lucaz/seele)
- [The source at GitHub](https://github.com/vollowx/seele)

## Browser Support

seele relies on the following modern web standards:

| feature                                                | baseline | Chromium | Firefox | Safari |
| ---                                                    | :---:    | :---:    | :---:   | :---:  |
| [`ElementInternals`][element-internals]                | 2023     | -        | -       | -      |
| [`:dir()`][:dir]                                       | 2023     | 120      | -       | -      |
| [Constructable Stylesheets][constructable-stylesheets] | 2024     | -        | 126     | -      |
| [`:state()`][:state]                                   | 2024     | 125      | 126     | -      |
| [`@starting-style`][starting-style]                    | 2024     | -        | -       | 17.5   |
| [`aria*Element`][aria-active] and similar              | 2025     | 135      | 136     | 16.4   |
| [Popover API][popover-api]                             | 2025     | -        | -       | 17     |
| [`CSSNumericValue`][css-numeric-value]                 | not yet  | -        | Nightly | -      |

_* `CSSNumericValue` is worked around currently so it does not raise the minimum
version of Firefox_

All of the above result in the following minimum requirements:

- Chromium: >= 135
- Firefox: >= 136
- Safari: >= 17.5

It is 2026 now, so you don't really need to worry about this. However, in the
future, the following web features might be used and require higher browser
versions:

| feature                  | benefits                             | baseline | Chromium | Firefox | Safari  |
| ---                      | ---                                  | :---:    | :---:    | :---:   | :---:   |
| [`anchor()`][anchor]     | remove the dependency `floating-dom` | 2026     | -        | 147     | 26      |
| [`alpha()`][alpha]       | replace `oklch()`                    | 2026     | 151      | 155     | 27      |
| [focusgroup][focusgroup] | replace roving focus code            | not yet  | 150      | not yet | not yet |

_* omitting a specific browser version means using that standard does not raise
the minimum required version of seele_

## Other Information

- [Roadmap](./docs/81-Roadmap.md)
- [Contributing](./CONTRIBUTING.md)
- [License (Apache-2.0)](./LICENSE)

[web-comps]: https://developer.mozilla.org/en-US/docs/Web/API/Web_components
[apg-patterns]: https://www.w3.org/WAI/ARIA/apg/patterns/
[lit]: https://lit.dev/
[element-internals]: https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals
[:dir]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:dir
[constructable-stylesheets]: https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/CSSStyleSheet
[:state]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:state
[aria-active]: https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/ariaActiveDescendantElement
[css-numeric-value]: https://developer.mozilla.org/en-US/docs/Web/API/CSSNumericValue
[popover-api]: https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
[starting-style]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style
[anchor]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/anchor
[alpha]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/alpha
[focusgroup]: https://open-ui.org/components/focusgroup-v2.explainer/
