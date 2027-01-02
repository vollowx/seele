---
title: Checkable mixin - seele/base
---

# `Checkable`

Provides live `checked` state backed by a `defaultChecked` (`checked`
attribute) fallback until `checked` is modified.

## Properties

| name             | description                                                    |
| ---------------- | -------------------------------------------------------------- |
| `checked`        | Current checked state; does not change the `checked` attribute |
| `defaultChecked` | Reflected boolean; mirrors the `checked` attribute             |

## Methods

| signature                 | description                                         |
| ------------------------- | --------------------------------------------------- |
| `_resetChecked() -> void` | Clears the dirty flag and restores `defaultChecked` |
