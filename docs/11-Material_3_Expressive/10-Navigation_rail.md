---
title: Navigation rail component - seele/m3
components:
  - m3/badge/badge
  - m3/button/icon-button
  - m3/navigation/navigation-rail-item
  - m3/navigation/navigation-rail
---

# Navigation rail

- WIP components, paths and API might change
- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/navigation/navigation-rail-item.js';
import '@vollowx/seele/m3/navigation/navigation-rail.js';
```

<!-- @show -->

```html
<md-nav-rail id="navigationRailDemo" expanded style="height: 320px">
  <md-icon-button
    slot="menu"
    id="navigationRailToggle"
    aria-label="Toggle navigation rail"
    size="m"
  >
    <iconify-icon icon="material-symbols:menu"></iconify-icon>
  </md-icon-button>
  <md-nav-rail-item label="Home" active>
    <iconify-icon icon="material-symbols:home-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:home"></iconify-icon>
    <md-badge slot="badge" value="0" circle></md-badge>
  </md-nav-rail-item>
  <md-nav-rail-item label="Search">
    <iconify-icon icon="material-symbols:search"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:search"></iconify-icon>
    <md-badge slot="badge" label="New"></md-badge>
  </md-nav-rail-item>
  <md-nav-rail-item label="Settings">
    <iconify-icon icon="material-symbols:settings-outline"></iconify-icon>
    <iconify-icon slot="active" icon="material-symbols:settings"></iconify-icon>
  </md-nav-rail-item>
</md-nav-rail>

<script>
  navigationRailToggle.onclick = () => {
    navigationRailDemo.expanded = !navigationRailDemo.expanded;
  };
</script>
```

Modal nav rail has not yet been implemented.

There is no disabled styles for the items since it's not documented.

Note that if you do not render this component server-side, \[expanded\] needs to
be set only on the md-nav-rail; otherwise to prevent layout-shift during
hydration, it needs to be set on items as well.

## `M3NavigationRail`

- Inherits [`LitElement`](lit-ele)

### Slots

| name   | description                                               |
| ------ | --------------------------------------------------------- |
|        | `md-nav-rail-item` elements                               |
| `menu` | Optional icon button for expanding the nav rail           |
| `fab`  | Optional FAB; its `hideLabel` is controlled by `expanded` |

### CSS custom properties

| name                            | description                             |
| ------------------------------- | --------------------------------------- |
| `--md-nav-rail-collapsed-width` | Collapsed rail width; `96px` by default |
| `--md-nav-rail-expanded-width`  | Expanded rail width; `220px` by default |

### Properties

| name            | description                                                                    |
| --------------- | ------------------------------------------------------------------------------ |
| `$items`        | All `md-nav-rail-item` elements                                                |
| `expanded`      | Reflected boolean; expands the nav rail                                        |
| `centered`      | Reflected boolean; centers nav items vertically                                |
| `wideIndicator` | Reflected boolean; stretches the active indicator; `wide-indicator` as an attr |

## `M3NavigationRailItem`

- Inherits [`Button`](../10-Base/10-Button.md)

### Slots

| name     | description          |
| -------- | -------------------- |
|          | Icon                 |
| `active` | Icon when `active`   |
| `badge`  | Optional `md-badge`  |

### Properties

| name         | description                               |
| ------------ | ----------------------------------------- |
| `label`      | String; also used as `aria-label`         |
| `active`     | Reflected boolean; marks current item     |
| `expanded`   | Reflected boolean; controlled by the rail |
| `$focusRing` |                                           |
| `$ripple`    |                                           |

[overview]: https://m3.material.io/components/navigation-rail/overview
[lit-ele]: https://lit.dev/docs/api/LitElement/
