---
title: Submenu class - seele/base
---

# `Submenu`

- Mixes [`InternalsAttached`](./20-InternalsAttached.md)

`Submenu` pairs a trigger [`MenuItem`](./10-MenuItem.md) with a sibling
[`MenuList`](./10-MenuList.md) submenu outside the item's DOM subtree. While the
submenu is open, the trigger gets `aria-haspopup="menu"`, `aria-expanded`, and
`:state(submenu-open)`.

## Slots

| name      | description                   |
| --------- | ----------------------------- |
|           | The trigger menu item         |
| `submenu` | The nested `MenuList` submenu |

## Properties

| name        | description                              |
| ----------- | ---------------------------------------- |
| `$item`     | The trigger `MenuItem`, or `null`        |
| `$allItems` | Array containing `$item`                 |
| `$submenu`  | The nested `MenuList` submenu, or `null` |
| `isOpen`    | Whether `$submenu` is open               |

## Methods

| signature                          | description                                           |
| ---------------------------------- | ----------------------------------------------------- |
| `open(focus = true) -> void`       | Opens the submenu, optionally focusing its first item |
| `close() -> void`                  |                                                       |
| `contains(node: Node?) -> boolean` | Whether `node` is inside `$submenu`                   |

## Events

| name                | description                                              |
| ------------------- | -------------------------------------------------------- |
| `menu-items-change` | Fired when slotted children change so `Menu` revalidates |
