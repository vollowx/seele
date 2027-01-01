---
title: Navigation bar component - seele/m3
components:
  - m3/badge/badge
  - m3/navigation/navigation-bar-item
  - m3/navigation/navigation-bar
---

# Navigation bar

- WIP components, paths and API might change
- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/navigation/navigation-bar-item.js';
import '@vollowx/seele/m3/navigation/navigation-bar.js';
```

<!-- @show -->

```html
<md-nav-bar>
  <md-nav-bar-item label="Home" active>
    <iconify-icon icon="material-symbols:home-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:home"></iconify-icon>
    <md-badge slot="badge" value="0" circle></md-badge>
  </md-nav-bar-item>
  <md-nav-bar-item label="Search">
    <iconify-icon icon="material-symbols:search"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:search"></iconify-icon>
    <md-badge slot="badge" label="New"></md-badge>
  </md-nav-bar-item>
  <md-nav-bar-item label="Settings">
    <iconify-icon icon="material-symbols:settings-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:settings"></iconify-icon>
  </md-nav-bar-item>
</md-nav-bar>
```

<!-- @show -->

```html
<md-nav-bar layout="horizontal">
  <md-nav-bar-item label="Home" active layout="horizontal">
    <iconify-icon icon="material-symbols:home-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:home"></iconify-icon>
  </md-nav-bar-item>
  <md-nav-bar-item label="Search" layout="horizontal">
    <iconify-icon icon="material-symbols:search"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:search"></iconify-icon>
    <md-badge slot="badge" value="0" circle></md-badge>
  </md-nav-bar-item>
  <md-nav-bar-item label="Settings" layout="horizontal">
    <iconify-icon icon="material-symbols:settings-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:settings"></iconify-icon>
  </md-nav-bar-item>
</md-nav-bar>
```

Note that if you do not render this component server-side, \[layout\] needs to
be set only on the md-nav-bar; otherwise to prevent layout-shift during
hydration, it needs to be set on items as well.

There is no disabled styles for the items since it's not documented.

## `M3NavigationBar`

- Inherits [`LitElement`](lit-ele)
- Mixes [`InternalsAttached`](../10-Base/20-InternalsAttached.md)

### Slots

| name | description             |
| ---- | ----------------------- |
|      | `md-nav-bar-item` items |

### Properties

| name     | description                                                      |
| -------- | ---------------------------------------------------------------- |
| `$items` | All `md-nav-bar-item` elements                                   |
| `layout` | Reflected string; `vertical` or `horizontal`; `vertical` default |

## `M3NavigationBarItem`

- Inherits [`Button`](../10-Base/10-Button.md)

### Slots

| name     | description          |
| -------- | -------------------- |
|          | Icon                 |
| `active` | Icon when `active`   |
| `badge`  | Optional `md-badge`  |

### Properties

| name         | description                                  |
| ------------ | -------------------------------------------- |
| `label`      | String; also used as `aria-label`            |
| `active`     | Reflected boolean; marks current item        |
| `layout`     | Reflected string; `vertical` or `horizontal` |
| `$focusRing` |                                              |
| `$ripple`    |                                              |

[overview]: https://m3.material.io/components/navigation-bar/overview
[lit-ele]: https://lit.dev/docs/api/LitElement/
