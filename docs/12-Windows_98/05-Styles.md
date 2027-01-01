---
title: Styles - seele/win98
---

# Styles

Windows 98 components use CSS variables for styling. Import the global
stylesheet to render the components correctly:

```css
@import '@vollowx/seele/win98/styles/base.css';
```

If your CSS bundler does not resolve Node packages, import it by path:

```css
@import 'path/to/node_modules/@vollowx/seele/src/win98/styles/base.css';
```

The stylesheet defines the Windows 98 colors, spacing and border variables on
`:root`, following [98.css](https://jdan.github.io/98.css/).
