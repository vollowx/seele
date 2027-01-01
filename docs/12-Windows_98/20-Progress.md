---
title: Progress component - seele/win98
components:
  - win98/progress/progress
---

# Progress

```typescript
import '@vollowx/seele/win98/progress/progress.js';
```

<!-- @show -->

```html
<win98-progress aria-label="Progress" value="35"></win98-progress>
<win98-progress aria-label="Progress" value="100" segmented></win98-progress>
```

## `Win98Progress`

- Inherits [`ProgressBar`](../10-Base/10-ProgressBar.md)

### Properties

| name        | description                                       |
| ----------- | ------------------------------------------------- |
| `segmented` | Reflected boolean; uses the segmented bar pattern |

### CSS Parts

| name  | description    |
| ----- | -------------- |
| `bar` | Filled portion |
