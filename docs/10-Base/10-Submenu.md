---
title: Submenu class - seele/base
---

# `Submenu`

- Mixes [`InternalsAttached`](./20-InternalsAttached.md)

`Submenu` pairs a trigger [`MenuItem`](./10-MenuItem.md) with a sibling
[`MenuList`](./10-MenuList.md) submenu outside the item's DOM subtree.

## Slots

| name      | description                   |
| --------- | ----------------------------- |
|           | The trigger menu item         |
| `submenu` | The nested `MenuList` submenu |

## Properties

| name       | description                              |
| ---------- | ---------------------------------------- |
| `$item`    | The trigger `MenuItem`, or `null`        |
| `$submenu` | The nested `MenuList` submenu, or `null` |

## Methods

| signature                    | description                                           |
| ---------------------------- | ----------------------------------------------------- |
| `open(focus = true) -> void` | Opens the submenu, optionally focusing its first item |

## Events

| name                 | description                                              |
| -------------------- | -------------------------------------------------------- |
| `submenu-slotchange` | Fired when slotted children change so `Menu` revalidates |
