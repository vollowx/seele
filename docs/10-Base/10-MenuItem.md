---
title: MenuItem class - seele/base
---

# `MenuItem`

- Mixes `Disableable`
- Mixes [`InternalsAttached`](./20-InternalsAttached.md)

`MenuItem` has the role `menuitem` and accepts a nested `MenuList` in its
`submenu` slot.

## Properties

| name          | description                           |
| ------------- | ------------------------------------- |
| `displayText` | Read-only string; trimmed `innerText` |
| `$submenu`    | Nested `MenuList`, or `null`          |
| `hasSubmenu`  | Whether a nested `MenuList` exists    |
| `submenuOpen` | Whether the submenu is open           |

## Methods

| signature                           | description                                           |
| ----------------------------------- | ----------------------------------------------------- |
| `openSubmenu(focus = true) -> void` | Opens the submenu, optionally focusing its first item |

## `MenuItemAnchor`

- Inherits [`MenuItem`](#menuitem)

Renders an internal `<a part="anchor" role="menuitem">` with focus delegated
from the host (`role="presentation"`).

### Properties

| name             | description                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `download`       | String or `null`; `null` by default; `''` means the filename is suggested by the browser |
| `href`           | String; `''` by default                                                                  |
| `hreflang`       | String; `''` by default                                                                  |
| `ping`           | `Array<string>` of space-separated URLs to ping; `[]` by default                         |
| `referrerpolicy` | String; `''` by default                                                                  |
| `rel`            | String; `''` by default                                                                  |
| `target`         | String; `''` by default                                                                  |
| `$anchor`        | The inner `<a>` element                                                                  |

### CSS Parts

| name     | description          |
| -------- | -------------------- |
| `anchor` | The inner `<a>` link |

### Methods

| signature                | description                  |
| ------------------------ | ---------------------------- |
| `click() -> void`        | Clicks the inner `<a>` link  |
| `_renderAnchor(content)` | Wraps `content` in the `<a>` |

## `MenuItemCheckbox`

- Inherits [`MenuItem`](#menuitem)
- Mixes [`Checkable`](./20-Checkable.md)

`MenuItemCheckbox` has the `menuitemcheckbox` role and toggles `checked` when
activated.

### Properties

| name    | description |
| ------- | ----------- |
| `value` |             |

### Events

| name     | description       |
| -------- | ----------------- |
| `change` | `detail: boolean` |

## `MenuItemRadio`

- Inherits [`MenuItem`](#menuitem)
- Mixes [`Checkable`](./20-Checkable.md)

`MenuItemRadio` has the `menuitemradio` role. Checking one unchecks other
`MenuItemRadio` elements in the nearest `fieldset`, [`MenuGroup`](./10-MenuGroup.md),
[`Menu`](./10-Menu.md), or `[role="menubar"]` ancestor.

### Properties

| name    | description |
| ------- | ----------- |
| `value` |             |

### Events

| name     | description |
| -------- | ----------- |
| `input`  |             |
| `change` |             |
