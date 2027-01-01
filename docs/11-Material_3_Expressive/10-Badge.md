---
components:
  - m3/badge/badge
  - m3/button/icon-button
---

# Badge

- [Material Design](overview)

```typescript
import '@vollowx/seele/m3/badge/badge.js';
```

<!-- @show -->

```html
<md-badge value="4" circle>
  <md-icon-button aria-label="Mail, 3 notifications">
    <iconify-icon icon="material-symbols:mail-outline"></iconify-icon>
  </md-icon-button>
</md-badge>
```

Inside components that own the layout, slot the badge with `slot="badge"`.
`start` and `block-end` do not apply to slotted badges.

```html
<md-nav-bar-item label="Inbox" aria-label="Inbox, 4 unread">
  <md-badge slot="badge" value="4" circle></md-badge>
</md-nav-bar-item>
```

The badge label is not in the ARIA tree. Put the count in the host element's
accessible name instead, for example "Mail, 4 unread" on the button, or use
`aria-describedby`.

## `M3Badge`

- Inherits [`LitElement`](lit-ele)

### Slots

| name | description                 |
| ---- | --------------------------- |
|      | The element under the badge |

### CSS Parts

| name    | description |
| ------- | ----------- |
| `badge` |             |

### Properties

| name       | description                                     |
| ---------- | ----------------------------------------------- |
| `value`    | Number                                          |
| `max`      | Number                                          |
| `label`    | String shown instead of the value               |
| `showZero` | Reflected boolean; `show-zero` as an attribute  |
| `small`    | Reflected boolean                               |
| `color`    | Reflected string; `tertiary` or `error`         |
| `start`    | Reflected boolean                               |
| `blockEnd` | Reflected boolean; `block-end` as an attribute  |
| `$badge`   |                                                 |

Note that `[color=tertiary]` is not officially documented.

[overview]: https://m3.material.io/components/badges/overview
[lit-ele]: https://lit.dev/docs/api/LitElement/
