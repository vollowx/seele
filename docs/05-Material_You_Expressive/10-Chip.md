---
title: Chip component - seele/m3
components:
  - m3/chip/filter-chip
---

# Chip

- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/chip/filter-chip.js';
import '@vollowx/seele/m3/chip/input-chip.js';
```

<!-- @show -->

```html
```

Note that only filter chips and input chips are provided, the assist and
suggestion chips are not recommended according to the Material You guidelines
since the [Expressive update](expressive-update), and use extra-small buttons
instead.

## `M3FilterChip`

- Inherits [`Button`](../04-Base/10-Button.md)
- Mixes [`ButtonToggleMixin`](../04-Base/20-ButtonToggleMixin.md)

### Slots

| name           | description                                      |
| ---            | ---                                              |
|                | The label                                        |
| `icon`         | The unchecked icon                               |
| `icon-checked` | The checked icon replacing the default checkmark |

### CSS Parts

| name           | description         |
| ---            | ---                 |
| `label`        | The label           |
| `icon`         | Unchecked icon slot |
| `icon-checked` | Checked icon slot   |

### Properties

| name       | description                           |
| ---        | ---                                   |
| `avatar`   | Reflected boolean; `false` by default |
| `elevated` | Reflected boolean; `false` by default |

[overview]: https://m3.material.io/components/chips/overview
[expressive-update]: https://m3.material.io/components/chips/overview#ea3b54d1-ba28-41df-b322-0c1bc739113e
