---
title: Menu component - seele/m3
components:
  - m3/menu/menu-list
  - m3/menu/menu-group
  - m3/menu/submenu
  - m3/menu/menu-item
  - m3/menu/menu-link
  - m3/menu/menu-checkbox
  - m3/menu/menu-radio
---

# Menu

- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/divider/divider.js';
import '@vollowx/seele/m3/menu/menu-list.js';
import '@vollowx/seele/m3/menu/menu-group.js';
import '@vollowx/seele/m3/menu/submenu.js';
import '@vollowx/seele/m3/menu/menu-item.js';
import '@vollowx/seele/m3/menu/menu-link.js';
import '@vollowx/seele/m3/menu/menu-checkbox.js';
import '@vollowx/seele/m3/menu/menu-radio.js';
```

<!-- @show -->

```html
<md-button id="someButton">File</md-button>
<md-menu-list for="someButton" vibrant>
  <md-menu-item>New Text File</md-menu-item>
  <md-menu-item>
    New File...
    <span slot="supporting-text">Not so supporting texts</span>
  </md-menu-item>
  <md-menu-item>
    <span slot="overline">Over it</span>
    New Window
    <iconify-icon slot="end" icon="material-symbols:window"></iconify-icon>
  </md-menu-item>
  <md-divider inset></md-divider>
  <md-submenu>
    <md-menu-item>
      Open File...
      <iconify-icon
        slot="end"
        icon="material-symbols:arrow-right"
      ></iconify-icon>
    </md-menu-item>
    <md-menu-list slot="submenu">
      <md-menu-item>10-Menu.md</md-menu-item>
      <md-menu-item>dialog.ts</md-menu-item>
      <md-menu-item>menulist.ts</md-menu-item>
      <md-menu-item>README.md</md-menu-item>
    </md-menu-list>
  </md-submenu>
  <md-menu-item>Open Folder...</md-menu-item>
  <md-divider inset></md-divider>
  <md-menu-item>Save</md-menu-item>
  <md-menu-item>Save As...</md-menu-item>
</md-menu-list>
```

You can have more precise control on the menu element by not using
`md-menu-list`, like this:

```html
<md-button id="anotherButton" aria-haspopup="menu" aria-controls="anotherMenu">
  Settings
</md-button>
<md-popup for="anotherButton" role="application" aria-roledescription="Menu">
  <md-menu id="anotherMenu" aria-label="Labeled menu" style="width: 200px">
    <md-menu-item>Alphabet</md-menu-item>
    <md-menu-item>Apple</md-menu-item>
    <md-menu-item>Blueprint</md-menu-item>
    <md-menu-item>Crust</md-menu-item>
    <md-menu-item>Introduction</md-menu-item>
    <md-menu-item>Json</md-menu-item>
    <md-menu-item>Klint</md-menu-item>
    <md-menu-item>Linter</md-menu-item>
    <md-menu-item>Market</md-menu-item>
    <md-menu-item>Manifest</md-menu-item>
    <md-menu-item>Zed</md-menu-item>
  </md-menu>
</md-popup>
```

You should set the `aria-roledescription` according to the language of your
webpage.

Note that only expressive menus are provided, the baseline ones are not.

<!-- @show -->

```html
<md-button id="viewMenuButton">View</md-button>
<md-menu-list for="viewMenuButton">
  <md-menu-checkbox checked>Word wrap</md-menu-checkbox>
  <md-menu-checkbox>Minimap</md-menu-checkbox>
  <md-divider inset></md-divider>
  <md-menu-group label="Sort by">
    <md-menu-radio checked>Name</md-menu-radio>
    <md-menu-radio>Date modified</md-menu-radio>
    <md-menu-radio>Size</md-menu-radio>
  </md-menu-group>
  <md-divider inset></md-divider>
  <md-menu-link
    href="https://m3.material.io/components/menus/overview"
    target="_blank"
    rel="noopener"
  >
    Documentation
    <iconify-icon slot="end" icon="material-symbols:open-in-new"></iconify-icon>
  </md-menu-link>
</md-menu-list>
```

## `M3MenuList`

- Inherits [`MenuList`](../10-Base/10-MenuList.md)

A popup that wraps an `M3Menu` inside a [`Popup`](../10-Base/10-Popup.md). Use
this for standalone menus anchored to a button or other control.

### CSS Custom Properties

| name                   | description                                                                       |
| ---------------------- | --------------------------------------------------------------------------------- |
| `--md-popup-animation` | `scale`, `fade`, or `none`; defaults to `scale` for menus and `fade` for submenus |

### Properties

| name      | description       |
| --------- | ----------------- |
| `vibrant` | Reflected boolean |
| `$menu`   |                   |

## `M3Menu`

A menu without popup or positioning, used inside `M3MenuList`.

- Inherits [`Menu`](../10-Base/10-Menu.md)

## `M3MenuGroup`

- Inherits [`MenuGroup`](../10-Base/10-MenuGroup.md)

## `M3Submenu`

- Inherits [`Submenu`](../10-Base/10-Submenu.md)

## `M3MenuItem`

- Inherits [`MenuItem`](../10-Base/10-MenuItem.md)
- Mixes `M3ItemHostMixin`

## `M3MenuLink`

- Inherits [`MenuItemAnchor`](../10-Base/10-MenuItem.md#menuitemanchor)
- Mixes `M3ItemHostMixin`

## `M3MenuCheckbox`

- Inherits [`MenuItemCheckbox`](../10-Base/10-MenuItem.md#menuitemcheckbox)
- Mixes `M3ItemHostMixin`

## `M3MenuRadio`

- Inherits [`MenuItemRadio`](../10-Base/10-MenuItem.md#menuitemradio)
- Mixes `M3ItemHostMixin`

[overview]: https://m3.material.io/components/menus/overview
