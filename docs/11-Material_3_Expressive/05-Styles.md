---
title: Styles - seele/m3
---

# Styles

"Styles" as per [m3.material.io/styles](https://m3.material.io/styles).

seele/m3 components use CSS variables for styling. To include the styles for
them, add this to your style files.

```css
@import '@vollowx/seele/m3/styles/base.css';
/* Required: elevation and typography tokens */

@import '@vollowx/seele/m3/styles/color-default-light.css' screen and (prefers-color-scheme: light);
@import '@vollowx/seele/m3/styles/color-default-dark.css' screen and (prefers-color-scheme: dark);
/* Demo color themes. Replace with your own theme variables in real projects. */

@import '@vollowx/seele/m3/styles/motion-expressive.css';
/* Required for motion tokens; use motion-standard.css for the standard scheme */

@import '@vollowx/seele/m3/styles/defaults.css';
/* Optional: basic styling for body, selection and links */
```

If your CSS bundler does not support resolving Node packages or you are not
using one, import them like this:

```css
@import 'path/to/node_modules/@vollowx/seele/src/m3/styles/base.css';
@import 'path/to/node_modules/@vollowx/seele/src/m3/styles/color-default-light.css' screen and (prefers-color-scheme: light);
@import 'path/to/node_modules/@vollowx/seele/src/m3/styles/color-default-dark.css' screen and (prefers-color-scheme: dark);
@import 'path/to/node_modules/@vollowx/seele/src/m3/styles/motion-expressive.css';
@import 'path/to/node_modules/@vollowx/seele/src/m3/styles/defaults.css';
```

Note that all these style files apply CSS variables to `:root`, effectively the
`<html>` element.

You can also find some references in [seele-example](seele-example-css).

## Color

You can use the official [Material Theme Builder](mat-theme-builder).
Export with "Web (CSS)" option, the CSS files contains the desired CSS
variables.

Though not recommended to use, there are default color themes provided for
demos. They can be used like:

```css
@import '@vollowx/seele/m3/styles/color-default-light.css' screen and (prefers-color-scheme: light);
@import '@vollowx/seele/m3/styles/color-default-dark.css' screen and (prefers-color-scheme: dark);
```

Again, there is no point using them.

## Elevation

```css
@import '@vollowx/seele/m3/styles/elevation.css';
```

Note that `base.css` imports this already.

## Motion Physics

```css
@import '@vollowx/seele/m3/styles/motion-expressive.css';
@import '@vollowx/seele/m3/styles/motion-standard.css';
```

If you do not want to apply them to `:root`, add either of them to where you
want them to take effect.

**Expressive** motion scheme:

```css
.selector {
  --md-sys-motion-spatial-fast: cubic-bezier(0.42, 1.67, 0.21, 0.9);
  --md-sys-motion-spatial-fast-duration: 350ms;
  --md-sys-motion-spatial-default: cubic-bezier(0.38, 1.21, 0.22, 1);
  --md-sys-motion-spatial-default-duration: 500ms;
  --md-sys-motion-spatial-slow: cubic-bezier(0.39, 1.29, 0.35, 0.98);
  --md-sys-motion-spatial-slow-duration: 650ms;

  --md-sys-motion-effects-fast: cubic-bezier(0.31, 0.94, 0.34, 1);
  --md-sys-motion-effects-fast-duration: 150ms;
  --md-sys-motion-effects-default: cubic-bezier(0.34, 0.8, 0.34, 1);
  --md-sys-motion-effects-default-duration: 200ms;
  --md-sys-motion-effects-slow: cubic-bezier(0.34, 0.88, 0.34, 1);
  --md-sys-motion-effects-slow-duration: 300ms;
}
```

**Standard** motion scheme:

```css
.selector {
  --md-sys-motion-spatial-fast: cubic-bezier(0.27, 1.06, 0.18, 1);
  --md-sys-motion-spatial-fast-duration: 350ms;
  --md-sys-motion-spatial-default: cubic-bezier(0.27, 1.06, 0.18, 1);
  --md-sys-motion-spatial-default-duration: 500ms;
  --md-sys-motion-spatial-slow: cubic-bezier(0.27, 1.06, 0.18, 1);
  --md-sys-motion-spatial-slow-duration: 750ms;

  --md-sys-motion-effects-fast: cubic-bezier(0.31, 0.94, 0.34, 1);
  --md-sys-motion-effects-fast-duration: 150ms;
  --md-sys-motion-effects-default: cubic-bezier(0.34, 0.8, 0.34, 1);
  --md-sys-motion-effects-default-duration: 200ms;
  --md-sys-motion-effects-slow: cubic-bezier(0.34, 0.88, 0.34, 1);
  --md-sys-motion-effects-slow-duration: 300ms;
}
```

To use these variables in JS, see [motion API](./20-Motion_API.md).

## Shape

Shape system is not yet introduced to seele/m3.

## Spacing

And spacing system is not yet introduced to seele/m3, too.

## Typography

```css
@import '@vollowx/seele/m3/styles/typography.css';
```

This file provides the default font attributes. To customize the font, add the
following code to your style file.

Note that `base.css` imports this already.

```css
.selector {
  --md-ref-typeface-brand: serif;
  --md-ref-typeface-plain: sans-serif;
}
```

[mat-theme-builder]: https://material-foundation.github.io/material-theme-builder/
[seele-example-css]: https://github.com/vollowx/seele-example/blob/main/main.css
