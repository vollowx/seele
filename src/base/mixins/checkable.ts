import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';

const checked = Symbol('checked');
const dirtyChecked = Symbol('dirtyChecked');

export declare class CheckableInterface {
  checked: boolean;
  defaultChecked: boolean;
  _resetChecked(): void;
}

export const Checkable = <T extends Constructor<LitElement>>(superClass: T) => {
  class CheckableElement extends superClass {
    declare private [checked]?: boolean;
    declare private [dirtyChecked]?: boolean;

    @property({ type: Boolean, attribute: false })
    get checked() {
      return this[dirtyChecked]
        ? !!this[checked]
        : this.hasAttribute('checked');
    }
    set checked(value: boolean) {
      const prev = this.checked;
      this[checked] = value;
      this[dirtyChecked] = true;
      this.requestUpdate('checked', prev);
    }

    @property({ type: Boolean, noAccessor: true, attribute: 'checked' })
    get defaultChecked() {
      return this.hasAttribute('checked');
    }
    set defaultChecked(value: boolean) {
      this.toggleAttribute('checked', value);
    }

    override attributeChangedCallback(
      name: string,
      old: string | null,
      value: string | null
    ) {
      super.attributeChangedCallback(name, old, value);
      if (name === 'checked' && !this[dirtyChecked]) {
        this.requestUpdate('checked', old !== null);
      }
    }

    _resetChecked() {
      const prev = this.checked;
      this[dirtyChecked] = false;
      this.requestUpdate('checked', prev);
    }
  }

  return CheckableElement as Constructor<CheckableInterface> & T;
};
