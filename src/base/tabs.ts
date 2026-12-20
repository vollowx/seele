import { LitElement, html, isServer } from 'lit';
import { property } from 'lit/decorators.js';

import { whenReady } from '../core/when-ready.js';
import { internals } from './mixins/internals-attached.js';
import { RovingListController } from './controllers/roving-list-controller.js';
import type { Tab } from './tab.js';
import type { TabPanel } from './tab-panel.js';

/**
 * @fires {CustomEvent} select
 */
export class Tabs extends LitElement {
  @property({ type: String }) switch: 'auto' | 'manual' = 'manual';
  @property({ type: String, reflect: true }) selected = '';

  get $tabs(): Array<Tab> {
    return [...(this.querySelectorAll('[seele-base=tab]') as NodeListOf<Tab>)];
  }
  get $panels(): Array<TabPanel> {
    return [
      ...(this.querySelectorAll(
        '[seele-base=tabpanel]'
      ) as NodeListOf<TabPanel>),
    ];
  }

  readonly listController = new RovingListController<Tab>(this, {
    getItems: () => this.$tabs.filter((t) => !t.disabled),
    orientation: 'horizontal',
    wrap: true,
    getInitialItem: (tabs) =>
      tabs.find((t) => t.value === this.selected) ?? tabs[0],
    observeAttributes: () => this.$tabs,
    onFocus: (tab) => {
      // TODO: prevent scrolling in other containers
      tab.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: 'smooth',
      });
    },
  });

  override render() {
    return html`
      <div part="tablist" role="tablist">
        <slot @slotchange=${this.#handleSlotChange}></slot>
      </div>
      <slot name="panels" @slotchange=${this.#handleSlotChange}></slot>
    `;
  }

  constructor() {
    super();
    if (!isServer) {
      this.addEventListener('keydown', this.#handleKeyDown.bind(this));
      this.addEventListener('click', this.#handleClick.bind(this));
    }
  }

  override connectedCallback() {
    super.connectedCallback();
    queueMicrotask(this.#handleSlotChange);
  }

  protected override updated(changed: Map<string, any>) {
    if (changed.has('selected') && this.selected) {
      const targetTab = this.$tabs.find((t) => t.value === this.selected);
      if (targetTab) this._selectTab(targetTab);
    }
  }

  #handleSlotChange = async () => {
    await whenReady(...(this.children as HTMLCollectionOf<HTMLElement>));
    if (!this.isConnected) return;

    const panels = this.$panels;
    this.$tabs.forEach((tab) => {
      const panel = panels.find((p) => p.value === tab.value);
      if (!panel) {
        console.error('[seele] Cannot find a matching panel for tab ', tab);
      } else {
        tab[internals].ariaControlsElements = [panel];
        panel[internals].ariaLabelledByElements = [tab];
      }
    });

    const targetTab = this.selected
      ? this.$tabs.find((t) => t.value === this.selected)
      : undefined;
    if (targetTab) this._selectTab(targetTab);
    this.listController.handleSlotchange();
  };

  #handleKeyDown(event: KeyboardEvent) {
    if (!(event.target as Element).closest('[seele-base=tab]')) return;
    const tabs = this.listController.items;
    if (!tabs.length) return;

    if (this.listController.handleKeydown(event, tabs)) {
      event.stopPropagation();
      if (this.switch === 'auto' && this.listController.focusedItem) {
        this._selectTab(this.listController.focusedItem, true);
      }
      return;
    }

    if (
      (event.key === 'Enter' || event.key === ' ') &&
      this.listController.focusedItem
    ) {
      event.preventDefault();
      event.stopPropagation();
      this._selectTab(this.listController.focusedItem, true);
    }
  }

  #handleClick(event: MouseEvent) {
    const tab = (event.target as HTMLElement).closest<Tab>('[seele-base=tab]');
    if (tab && !tab.disabled && this.$tabs.includes(tab)) {
      this.focusTab(tab);
      this._selectTab(tab, true);
    }
  }

  focusTab(tab: Tab) {
    this.listController.focusItem(tab);
  }

  protected _selectTab(selectedTab: Tab, dispatchEvent = false) {
    this.selected = selectedTab.value;
    const panels = this.$panels;

    this.$tabs.forEach((tab) => {
      tab.selected = tab === selectedTab;
    });
    panels.forEach((panel) => {
      if (panel.value && selectedTab.value) {
        panel.selected = panel.value === selectedTab.value;
      }
    });
    this.listController.setFocusedItem(selectedTab);
    this.listController.updateTabIndicies();

    if (dispatchEvent)
      this.dispatchEvent(
        new CustomEvent('select', {
          detail: { tab: selectedTab, value: this.selected },
          bubbles: true,
          composed: true,
        })
      );
  }
}
