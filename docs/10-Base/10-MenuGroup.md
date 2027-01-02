---
title: MenuGroup class - seele/base
---

# `MenuGroup`

- Inherits [`List`](./10-List.md)

`MenuGroup` has the `group` role and groups related menu items, including
`MenuItemRadio` items.

## CSS Parts

| name    | description     |
| ------- | --------------- |
| `label` | The group label |

## Properties

| name        | description                                             |
| ----------- | ------------------------------------------------------- |
| `label`     | Reflected string; also sets `aria-label`                |
| `$allItems` | Read-only array of slotted elements that are menu items |

## Events

| name                    | description                                                    |
| ----------------------- | -------------------------------------------------------------- |
| `menu-group-slotchange` | Pass `slotchange` through Shadow Root for `Menu` to revalidate |
