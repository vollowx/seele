---
title: Overview - seele
components:
  - m3/button/common-button
---

# seele

seele is a generic and extensible [Web Components][web-comps] library with a
focus on accessibility and keyboard-control.

It provides base component classes, mixins and controllers for authoring
components in the design you want, and also styled components in the [following
design guideline(s)](#design-systems).

_\* seele is an abbrev for "Standard Extensible Elements". Though having nothing
to do with "souls", seele is pronounced /ˈzeːlə/, as it is in German._

<!-- @uncomment
<div class="overview-links">
  <md-button-link size="xl" square href="./m3/playground/">
    <iconify-icon slot="icon" icon="material-symbols:category-outline"></iconify-icon>
    Playground
  </md-button-link>
  <md-button-link variant="tonal" size="xl" href="https://vollowx.github.io/timor/">
    <iconify-icon slot="icon" icon="material-symbols:globe-clock"></iconify-icon>
    Demo app - Timor
  </md-button-link>
</div>
<p><i>* As per experience from the Eleventy website, yes, this size of buttons is probably necessary.</i></p>

<style>
.overview-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-block: 1em 0;

}
@media (width > 800px) {
  .overview-links {
    flex-direction: row;

    md-button-link {
      flex-shrink: initial;

      &:first-child { flex: 0.55; }
      &:last-child { flex: 0.45; }
    }
  }
}
</style>
-->

## Quick start

To try seele without installing, you can load seele from a CDN with an
[import map][importmap]:

```html
<script type="importmap">
  {
    "imports": {
      "@vollowx/seele/": "https://esm.run/@vollowx/seele/"
    }
  }
</script>
<script type="module">
  import '@vollowx/seele/all.js';
</script>

<md-button>Filled button</md-button>
<md-switch checked aria-label="draggable switch"></md-switch>
<md-loading contained aria-label="loading nothing"></md-loading>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vollowx/seele/src/m3/styles/base.css"/>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vollowx/seele/src/m3/styles/motion-expressive.css"/>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vollowx/seele/src/m3/styles/defaults.css"/>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vollowx/seele/src/m3/styles/color-default-light.css" media="screen and (prefers-color-scheme: light)" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vollowx/seele/src/m3/styles/color-default-dark.css" media="screen and (prefers-color-scheme: dark)" />
```

Note that the style files are not meant to be imported separately but to be
bundled in real applications.

There is also a [JS Bin](https://jsbin.com/wazohotece/edit?html,output) if you
prefer to try in that way.

## Getting started

- [Installation](./01-Installation.md) - Add seele to your project.
- [Usage](./02-Usage.md) - Import components and use them in HTML and JavaScript.
- [Server-side rendering](./30-Server_side_rendering.md) - render seele
  components on the server.

## Reference

- [Compatibility](./80-Compatibility.md) (Chromium: >= 135, Firefox: >= 136 and Safari: >= 17.5).
- [Roadmap](./81-Roadmap.md).

## Design systems

seele has component behaviors in `base` and visuals in design systems that
extend it. You can choose one design system below and use components inside;
when you are writing your own ones, `base` and `core` are lower-level parts you
will import from and design systems depend on.

| overview page                                                      | path prefix | design                                |
| ------------------------------------------------------------------ | ----------- | ------------------------------------- |
| [Material 3 Expressive](./11-Material_3_Expressive/00-Overview.md) | `m3`        | Google's [Material Design 3][m3-home] |
| [Windows 98](./12-Windows_98/00-Overview.md)                       | `win98`     | Windows 98 look                       |

Each design system contains not only components, but also assets like styles
and helper utils. See `00-Overview.md` for each design system for its full
component list.

### Foundations

- [`base`](./10-Base/00-Overview.md) or "primitives" if you'd like to call.
  Import from it if you are writing your own components.
- `core` includes decorators and utilities like focus control. It has no
  components of its own.

## Notes

1. If a component gets some properties or parts by extending or mixing, the
   properties and parts are only shown at the super class or mixins.

This documentation is also available at:

- as a website with demos rendered
  - [tideover.cc/seele/docs/](https://tideover.cc/seele/docs/)
  - [lucaz.srht.site](https://lucaz.srht.site/) (auto-built site, external resources like icons cannot be loaded)
- as Markdown
  - [SourceHut](https://git.sr.ht/~lucaz/seele/tree/main/item/docs/00-Overview.md)
  - [GitHub](https://github.com/vollowx/seele/blob/main/docs/00-Overview.md)

[web-comps]: https://developer.mozilla.org/en-US/docs/Web/API/Web_components
[m3-home]: https://m3.material.io/
[importmap]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap
