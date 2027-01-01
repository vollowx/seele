---
title: Usage - seele
---

# Usage

## Register components

seele components are standard custom elements. A component is registered as a
side-effect when its kebab-case * module is evaluated, so import it once before
rendering the corresponding tag:

```typescript
// Import all components (not recommended in production)
import '@vollowx/seele';

// Or import only the components you use
import '@vollowx/seele/m3/button/common-button.js';
import '@vollowx/seele/m3/checkbox/checkbox.js';

import '@vollowx/seele/win98/button/button.js';
```

`import '@vollowx/seele'` and `import '@vollowx/seele/all.js'` both register all
components.

Modules are imported as `@vollowx/seele/<category>/<file>.js`, where
`<category>` is `core`, `base`, `m3` or `win98` (see
[Design systems](./00-Overview.md#design-systems)). `core` contains utilities
rather than components; `base` components live directly under `base/` and
mixins under `base/mixins/`. The file name does not always match the custom
element tag name, so each component page documents its import path and tag
name. Component modules import the sub-components they need automatically.

To see every module you can import directly, see [all.ts][all].

_\* kebab-case was explictly mentioned because registrations were all
side-effects of importing a component file; starting from 0.16 of seele, some of
the component files will be split into `ElementName.ts` and `element-name.ts`,
the former exports the class only, while the latter one registers the element._

## Styles

`base` components are unstyled. Material 3 and Windows 98 components depend on
the shared CSS variables in their stylesheets. See
[Material 3 Styles](./11-Material_3_Expressive/05-Styles.md) and
[Windows 98 Styles](./12-Windows_98/05-Styles.md) for the stylesheets to import
and how to theme them. Some of the CSS variables can be scoped to a wrapper
element instead of only defining them on `:root`, so themes can be applied to
part of a page.

## Use components in HTML

Once registered, components are used like any other HTML element:

```html
<md-button variant="tonal">Save changes</md-button>

<md-switch checked aria-label="Enable notifications"></md-switch>

<md-filled-text-field name="email" type="email" label="Email" required>
</md-filled-text-field>

<md-loading contained aria-label="Loading"></md-loading>
```

Attributes are written in kebab-case, while the equivalent JavaScript
properties are camelCase. Boolean attributes work like native HTML boolean
attributes: the attribute being present means `true`.

```js
const button = document.querySelector('md-button');
button.variant = 'outlined';
button.trailingIcon = true; // equivalent to the trailing-icon attribute
```

Properties that are reflected also update their attribute when changed. Each
component page lists its properties, events, methods, slots, CSS parts and CSS
custom properties, along with inherited behavior from its base class or mixins.

### Events and methods

Interactive components dispatch events such as `click`, `change` and `input`.
Dialogs also expose methods such as `show()` and `close()`. Listen on the custom
element as usual:

```js
const checkbox = document.querySelector('md-checkbox');

checkbox.addEventListener('change', () => {
  console.log('checked:', checkbox.checked);
});
```

Other custom events are documented per component.

## Forms

Form-associated components use the browser's `ElementInternals` API, so they
participate in native `<form>` submission, validation and reset just like
built-in controls:

```html
<form>
  <md-filled-text-field name="email" type="email" label="Email" required>
  </md-filled-text-field>

  <label>
    <md-checkbox
      name="newsletter"
      aria-label="Subscribe to newsletter"
    ></md-checkbox>
    Subscribe to newsletter
  </label>

  <md-button type="submit">Subscribe</md-button>
</form>
```

Use the `name` attribute to include a control's value in `FormData`, and the
usual validation APIs (`checkValidity()`, `reportValidity()`, `validity`) work
on the controls and their form.

Form controls need accessible names. Use `label` on text fields and selects, and
`aria-label` on controls such as checkboxes and switches.

## Customizing styles

Because components use Shadow DOM, their internals are isolated from the root
document. To style them, you may use (as documented per component):

- CSS custom properties - theme tokens and component-specific variables. For
  example `--md-circular-progress-thickness`.
- `::part()` - directly style exposed internal elements, for example
  `md-select::part(menu)`.

## Writing your own element

`base` components and mixins provide behavior and accessibility without styles.
You can extend one with Lit and add your own markup and styles. For example, a
custom button can inherit keyboard handling, form association and the `type`
property from the base button:

```typescript
import { css, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { Button } from '@vollowx/seele/base/button.js';

@customElement('my-button')
export class MyButton extends Button {
  static override styles = [
    ...super.styles,
    css`
      :host {
        border: 1px solid currentColor;
        border-radius: 4px;
        padding: 4px 12px;
      }
    `,
  ];

  override render() {
    return html`<slot></slot>`;
  }
}
```

Import the module once, then use `<my-button>Click me</my-button>` like any
other component. To build a form control from scratch or reuse smaller pieces,
the mixins in `@vollowx/seele/base/mixins/` such as `FormAssociated` and
`InternalsAttached` can be composed with your base element. See
[Base](./10-Base/00-Overview.md) for the available classes, mixins and
controllers.

## Using with frameworks

Components from seele are standard Web Components, so theoretically they can be
used with any frameworks like React and Vue. However for some of them, like
React, you might still need to write some wrappers to deal with properties more
conveniently. No wrappers are currently provided. You may be interested in:

- https://vuejs.org/guide/extras/web-components.html
- https://react.dev/reference/react-dom/components#custom-html-elements

[all]: https://github.com/vollowx/seele/blob/main/src/all.ts
