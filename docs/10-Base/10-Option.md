---
title: Option class - seele/base
---

# `Option`

- Inherits [`ListItem`](./10-ListItem.md)
- Mixes `Disableable`

`Option` has the role `option`.

## Properties

| name              | description                                                           |
| ----------------- | --------------------------------------------------------------------- |
| `focused`         | Reflected boolean; set during keyboard and pointer navigation         |
| `value`           | Value attribute, or trimmed text content when the attribute is absent |
| `selected`        | Current selection; does not change the `selected` attribute           |
| `defaultSelected` | Reflected boolean; the `selected` attribute used for reset            |

## Methods

| signature                  | description                                |
| -------------------------- | ------------------------------------------ |
| `focus() -> void`          | Sets `focused` without moving DOM focus    |
| `blur() -> void`           | Clears `focused`                           |
| `resetSelection() -> void` | Restores `selected` from `defaultSelected` |
