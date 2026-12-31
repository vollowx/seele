---
title: Chip component - seele/m3
components:
  - m3/chip/chip-set
  - m3/chip/filter-chip
---

# Chip

- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/chip/chip-set.js';
import '@vollowx/seele/m3/chip/filter-chip.js';
// import '@vollowx/seele/m3/chip/input-chip.js';
```

<!-- @show -->

```html
<md-chip-set style="width: 256px">
  <md-filter-chip>Realistic</md-filter-chip>
  <md-filter-chip>Open World</md-filter-chip>
  <md-filter-chip>Third Person</md-filter-chip>
  <md-filter-chip>Sandbox</md-filter-chip>
  <md-filter-chip>Adventure</md-filter-chip>
</md-chip-set>

<br />

<md-chip-set style="width: 256px" multiple>
  <md-filter-chip elevated>All</md-filter-chip>
  <md-filter-chip elevated>Traditional</md-filter-chip>
  <md-filter-chip elevated checked>Slab</md-filter-chip>
  <md-filter-chip elevated>Modern</md-filter-chip>
  <md-filter-chip elevated>Didone</md-filter-chip>
</md-chip-set>

<br />

<md-chip-set multiple>
  <md-filter-chip>
    <iconify-icon icon="material-symbols:music-note-2" slot="icon"></iconify-icon>
    Music
  </md-filter-chip>
  <md-filter-chip>
    <iconify-icon icon="material-symbols:download" slot="icon"></iconify-icon>
    <iconify-icon icon="material-symbols:task-alt" slot="icon-checked"></iconify-icon>
    Downloads
  </md-filter-chip>
</md-chip-set>
```

Note that only filter chips and input chips are provided, the assist and
suggestion chips are not recommended according to the Material You guidelines
since the [Expressive update](expressive-update). For replacements, use
extra-small buttons instead.

Input chips are not implemented yet.

## `M3FilterChip`

- Inherits [`Button`](../10-Base/10-Button.md)
- Mixes [`ButtonToggleMixin`](../10-Base/20-ButtonToggleMixin.md)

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

## `M3ChipSet`

- Inherits [`LitElement`](lit-ele)

### Properties

| name               | description                                                                |
| ---                | ---                                                                        |
| `scrollable`       | Reflected boolean; make the container scrollable instead of wrapping chips |
| `multiple`         | Boolean; allow multiple chips to be checked at the same time               |
| `requireSelection` | Boolean; require at least one chip to remain checked                       |
| `$chips`           | All slotted chip elements                                                  |

[overview]: https://m3.material.io/components/chips/overview
[expressive-update]: https://m3.material.io/components/chips/overview#ea3b54d1-ba28-41df-b322-0c1bc739113e
[lit-ele]: https://lit.dev/docs/api/LitElement/
