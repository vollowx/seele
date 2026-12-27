---
title: Installation - seele
---

# Installation

seele is published on npm as [`@vollowx/seele`][npm-package] and is distributed
as ES modules. There are no builds in other formats or minimized builds.

## Install with a package manager

```sh
npm i @vollowx/seele
```

Because components are imported through Node package paths, your dev server and
bundler need to resolve bare module specifiers. Any modern bundler or dev server
that supports ES modules works, for example [Vite][vite],
[web-dev-server][web-dev-server] or [esbuild][esbuild].

[seele-example][seele-example] contains a minimal working setup for using seele
(or, in fact, any other Web Components library).

### TypeScript

Type declarations are included in the package. Importing a component module also
augments `HTMLElementTagNameMap`, which allows APIs like `querySelector()` to
return correctly typed elements in TypeScript.

### Styles

`base` components are unstyled, and Windows 98 components bring their own
component styles. Material 3 components depend on the shared design tokens and
motion variables in the `m3` stylesheets. See
[Styles](./11-Material_3_Expressive/05-Styles.md) for the stylesheets to import
and how to theme them.

## Next steps

- [Usage](./02-Usage.md) - Import components and use them in HTML and JavaScript.
- [Server-side rendering](./30-Server_side_rendering.md) - render seele
  components on the server.

[npm-package]: https://www.npmjs.com/package/@vollowx/seele
[seele-example]: https://github.com/vollowx/seele-example/
[vite]: https://vite.dev/
[web-dev-server]: https://modern-web.dev/docs/dev-server/overview/
[esbuild]: https://esbuild.github.io/
