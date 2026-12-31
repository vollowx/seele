import { LitElement } from 'lit';

export const internals = Symbol('internals');
const privateInternals = Symbol('privateInternals');

export const updateInternals = Symbol('updateInternals');
export const replaceStates = Symbol('replaceStates');
export const toggleState = Symbol('toggleState');

export declare class InternalsAttachedInterface {
  [internals]: ElementInternals;
  [updateInternals]?(): void;
  [replaceStates](del: Array<string>, add: Array<string | null>): void;
  [toggleState](state: string, force?: boolean): boolean;
}

export const InternalsAttached = <T extends Constructor<LitElement>>(
  superClass: T
) => {
  class InternalsAttachedElement extends superClass {
    get [internals]() {
      if (!this[privateInternals]) {
        this[privateInternals] = this.attachInternals();
      }
      return this[privateInternals]!;
    }
    declare [privateInternals]?: ElementInternals;

    [replaceStates](del: Array<string>, add: Array<string | null>): void {
      del.forEach((state) => this[internals].states.delete(state));
      add.forEach((state) => {
        if (state) this[internals].states.add(state);
      });
    }

    [toggleState](state: string, force?: boolean): boolean {
      const shouldAdd = force ?? !this[internals].states.has(state);
      if (shouldAdd) this[internals].states.add(state);
      else this[internals].states.delete(state);
      return shouldAdd;
    }
  }
  return InternalsAttachedElement as Constructor<InternalsAttachedInterface> &
    T;
};
